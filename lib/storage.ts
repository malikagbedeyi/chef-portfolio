import "server-only";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { v2 as cloudinary } from "cloudinary";
import sharp from "sharp";
import { prisma } from "@/lib/prisma";
import { classifyFile } from "@/lib/media-types";
import { toMediaView, type MediaView } from "@/lib/media";
import { UserError } from "@/server/actions/_helpers";

/*
 * One storage interface, two backends:
 *  - Cloudinary (production): the browser uploads straight to Cloudinary with a signed request.
 *  - Local (development only): files are written to /public/uploads.
 * Nothing in production writes to the server's disk.
 */

export function cloudinaryConfigured(): boolean {
  return !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

function configure() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export type UploadTarget =
  | {
      mode: "cloudinary";
      url: string;
      fields: Record<string, string | number>;
    }
  | { mode: "local"; url: string };

export type UploadRequest = { filename: string; type: string; size: number };

/** Step 1 of an upload: where should the browser send the file? */
export function getUploadTarget(req: UploadRequest): UploadTarget {
  const c = classifyFile({ name: req.filename, type: req.type, size: req.size });
  if (!c.ok) throw new Error(c.error);
  if (!cloudinaryConfigured()) return { mode: "local", url: "/api/admin/upload" };
  configure();
  const timestamp = Math.round(Date.now() / 1000);
  const folder = process.env.CLOUDINARY_FOLDER || "chef-portfolio";
  const toSign = { folder, timestamp };
  const signature = cloudinary.utils.api_sign_request(toSign, process.env.CLOUDINARY_API_SECRET!);
  const resource = c.kind === "VIDEO" ? "video" : "image";
  return {
    mode: "cloudinary",
    url: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/${resource}/upload`,
    fields: { api_key: process.env.CLOUDINARY_API_KEY!, timestamp, signature, folder },
  };
}

export type CloudinaryResult = {
  secure_url: string;
  public_id: string;
  resource_type: string;
  format?: string;
  width?: number;
  height?: number;
  duration?: number;
  bytes?: number;
};

/** Looks up the file being replaced and refuses a photo-for-video (or video-for-photo) swap. */
async function findReplaceTarget(replaceId: string, newKind: "IMAGE" | "VIDEO") {
  const old = await prisma.media.findUnique({ where: { id: replaceId } });
  if (!old) throw new UserError("That file no longer exists.");
  if (old.kind !== newKind) {
    throw new UserError(old.kind === "VIDEO" ? "Please choose a video to replace a video." : "Please choose a photo to replace a photo.");
  }
  return old;
}

/** Step 2 (Cloudinary): the browser finished uploading, so save the library row (or update it when replacing). */
export async function finalizeUpload(input: { result: CloudinaryResult; filename: string; replaceId?: string | null }): Promise<MediaView> {
  const r = input.result;
  const isVideo = r.resource_type === "video";
  if (!r.secure_url.startsWith(`https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`)) {
    throw new Error("That upload did not come from your Cloudinary account.");
  }
  const data = {
    kind: (isVideo ? "VIDEO" : "IMAGE") as "VIDEO" | "IMAGE",
    provider: "CLOUDINARY" as const,
    url: r.secure_url,
    publicId: r.public_id,
    posterUrl: null,
    mimeType: `${r.resource_type}/${r.format ?? ""}`,
    bytes: r.bytes ?? null,
    width: r.width ?? null,
    height: r.height ?? null,
    duration: r.duration ?? null,
  };
  if (input.replaceId) {
    let old;
    try {
      old = await findReplaceTarget(input.replaceId, data.kind);
    } catch (e) {
      // The browser already sent the file to Cloudinary; don't leave it behind unused.
      await removeStored({ provider: "CLOUDINARY", kind: data.kind, url: data.url, publicId: data.publicId, posterUrl: null }).catch(() => undefined);
      throw e;
    }
    const updated = await prisma.media.update({ where: { id: old.id }, data });
    await removeStored(old).catch(() => undefined);
    return toMediaView(updated)!;
  }
  const created = await prisma.media.create({ data: { ...data, alt: "" } });
  return toMediaView(created)!;
}

type StoredFile = { provider: "CLOUDINARY" | "LOCAL" | "EXTERNAL"; kind: "IMAGE" | "VIDEO"; url: string; publicId: string | null; posterUrl: string | null };

async function removeStored(m: StoredFile): Promise<void> {
  if (m.provider === "CLOUDINARY" && m.publicId && cloudinaryConfigured()) {
    configure();
    await cloudinary.uploader.destroy(m.publicId, { resource_type: m.kind === "VIDEO" ? "video" : "image", invalidate: true });
  } else if (m.provider === "LOCAL" && m.url.startsWith("/uploads/")) {
    for (const u of [m.url, m.posterUrl]) {
      if (u && u.startsWith("/uploads/")) await unlink(path.join(process.cwd(), "public", u)).catch(() => undefined);
    }
  }
  // Seeded placeholder files under /placeholder are never deleted from disk.
}

/** Delete the stored file (the library row is removed by the caller after the "in use" check). */
export async function deleteMedia(m: StoredFile): Promise<void> {
  await removeStored(m);
}

// ── Local mode (development) ──────────────────────────────────────────────────

export type LocalSave = {
  buffer: Buffer;
  filename: string;
  type: string;
  poster?: Buffer | null;
  width?: number | null;
  height?: number | null;
  duration?: number | null;
  replaceId?: string | null;
};

/** Writes the file under public/uploads/YYYY/MM and saves/updates the library row. Dev only. */
export async function saveLocalUpload(input: LocalSave): Promise<MediaView> {
  if (process.env.NODE_ENV === "production") throw new Error("Local uploads are only for development. Connect Cloudinary to upload files.");
  const c = classifyFile({ name: input.filename, type: input.type, size: input.buffer.length });
  if (!c.ok) throw new Error(c.error);
  // Check the swap before writing anything to disk.
  const replacing = input.replaceId ? await findReplaceTarget(input.replaceId, c.kind) : null;

  let buffer = input.buffer;
  let width = input.width ?? null;
  let height = input.height ?? null;
  if (c.kind === "IMAGE") {
    // Re-encoding drops EXIF data (such as GPS location) and applies the camera rotation. GIFs are left alone (animation).
    if (input.type !== "image/gif") {
      try {
        buffer = await sharp(input.buffer).rotate().toBuffer();
      } catch {
        throw new Error("That image looks damaged and could not be read.");
      }
    }
    try {
      const meta = await sharp(buffer).metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
    } catch {
      /* keep nulls */
    }
  }

  const now = new Date();
  const dirRel = path.posix.join("uploads", String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, "0"));
  const dirAbs = path.join(process.cwd(), "public", dirRel);
  await mkdir(dirAbs, { recursive: true });
  const base = randomUUID();
  const fileName = `${base}.${c.ext}`;
  await writeFile(path.join(dirAbs, fileName), buffer);
  const url = `/${dirRel}/${fileName}`;

  let posterUrl: string | null = null;
  if (c.kind === "VIDEO" && input.poster) {
    const posterName = `${base}-poster.jpg`;
    await writeFile(path.join(dirAbs, posterName), input.poster);
    posterUrl = `/${dirRel}/${posterName}`;
  }

  const data = {
    kind: c.kind,
    provider: "LOCAL" as const,
    url,
    publicId: null,
    posterUrl,
    mimeType: input.type,
    bytes: buffer.length,
    width,
    height,
    duration: input.duration ?? null,
  };

  if (replacing) {
    const updated = await prisma.media.update({ where: { id: replacing.id }, data });
    await removeStored(replacing).catch(() => undefined);
    return toMediaView(updated)!;
  }
  const created = await prisma.media.create({ data: { ...data, alt: "" } });
  return toMediaView(created)!;
}
