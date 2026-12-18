"use client";

import { finishCloudinaryUpload, requestUploadTarget } from "@/server/actions/media";
import { classifyFile } from "@/lib/media-types";
import type { MediaView } from "@/lib/media";

/** Read width / height / length of a video in the browser, and grab a still frame to use as its poster. */
async function inspectVideo(file: File): Promise<{ width: number; height: number; duration: number; poster: Blob | null }> {
  const url = URL.createObjectURL(file);
  try {
    const v = document.createElement("video");
    v.preload = "auto";
    v.muted = true;
    v.playsInline = true;
    v.src = url;
    await new Promise<void>((resolve, reject) => {
      v.onloadeddata = () => resolve();
      v.onerror = () => reject(new Error("This video can't be read by your browser."));
    });
    const duration = v.duration || 0;
    try {
      v.currentTime = Math.min(1, duration / 4);
      await new Promise<void>((resolve) => {
        v.onseeked = () => resolve();
        setTimeout(resolve, 2000);
      });
    } catch {
      /* use the first frame */
    }
    let poster: Blob | null = null;
    try {
      const scale = Math.min(1, 1920 / (v.videoWidth || 1920));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(v.videoWidth * scale);
      canvas.height = Math.round(v.videoHeight * scale);
      canvas.getContext("2d")?.drawImage(v, 0, 0, canvas.width, canvas.height);
      poster = await new Promise<Blob | null>((res) => canvas.toBlob((b) => res(b), "image/jpeg", 0.82));
    } catch {
      poster = null;
    }
    return { width: v.videoWidth, height: v.videoHeight, duration, poster };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function xhrPost(url: string, body: FormData, onProgress?: (pct: number) => void): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => resolve({ status: xhr.status, text: xhr.responseText });
    xhr.onerror = () => reject(new Error("The connection dropped during the upload. Please try again."));
    xhr.send(body);
  });
}

export type UploadOptions = { replaceId?: string | null; onProgress?: (pct: number) => void };

/**
 * Upload one file to the media library. Production: straight to Cloudinary with a signed request.
 * Development without Cloudinary: to /api/admin/upload. Throws an Error with a plain-words message.
 */
export async function uploadFile(file: File, opts: UploadOptions = {}): Promise<MediaView> {
  const c = classifyFile(file);
  if (!c.ok) throw new Error(c.error);

  const targetRes = await requestUploadTarget({ filename: file.name, type: file.type, size: file.size });
  if (!targetRes.ok || !targetRes.data) throw new Error(targetRes.message);
  const target = targetRes.data;

  if (target.mode === "cloudinary") {
    const form = new FormData();
    for (const [k, v] of Object.entries(target.fields)) form.append(k, String(v));
    form.append("file", file);
    const res = await xhrPost(target.url, form, opts.onProgress);
    if (res.status < 200 || res.status >= 300) {
      let msg = "Cloudinary did not accept the file.";
      try {
        msg = JSON.parse(res.text)?.error?.message ?? msg;
      } catch {
        /* keep default */
      }
      throw new Error(msg);
    }
    const result = JSON.parse(res.text);
    const done = await finishCloudinaryUpload({
      filename: file.name,
      replaceId: opts.replaceId ?? null,
      result: {
        secure_url: result.secure_url,
        public_id: result.public_id,
        resource_type: result.resource_type,
        format: result.format,
        width: result.width,
        height: result.height,
        duration: result.duration,
        bytes: result.bytes,
      },
    });
    if (!done.ok || !done.data) throw new Error(done.message);
    return done.data;
  }

  const form = new FormData();
  form.append("file", file);
  if (opts.replaceId) form.append("replaceId", opts.replaceId);
  if (c.kind === "VIDEO") {
    try {
      const info = await inspectVideo(file);
      form.append("width", String(info.width));
      form.append("height", String(info.height));
      form.append("duration", String(info.duration));
      if (info.poster) form.append("poster", info.poster, "poster.jpg");
    } catch {
      /* the server still saves the video without extra details */
    }
  }
  const res = await xhrPost(target.url, form, opts.onProgress);
  let json: { media?: MediaView; error?: string } = {};
  try {
    json = JSON.parse(res.text);
  } catch {
    /* ignore */
  }
  if (res.status < 200 || res.status >= 300 || !json.media) throw new Error(json.error ?? "The upload failed. Please try again.");
  return json.media;
}
