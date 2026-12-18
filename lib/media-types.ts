/** Which files the media library accepts (checked in the browser and again on the server). */
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};
export const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 200 * 1024 * 1024;
export const ACCEPT_ATTR = "image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime";

const mb = (n: number) => `${Math.round(n / 1024 / 1024)} MB`;

export type Classified = { ok: true; kind: "IMAGE" | "VIDEO"; ext: string } | { ok: false; error: string };

export function classifyFile(f: { type: string; name: string; size: number }): Classified {
  const type = f.type.toLowerCase();
  if (type in IMAGE_TYPES) {
    if (f.size > MAX_IMAGE_BYTES) return { ok: false, error: `“${f.name}” is too big. Photos can be up to ${mb(MAX_IMAGE_BYTES)}.` };
    return { ok: true, kind: "IMAGE", ext: IMAGE_TYPES[type]! };
  }
  if (type in VIDEO_TYPES) {
    if (f.size > MAX_VIDEO_BYTES) return { ok: false, error: `“${f.name}” is too big. Videos can be up to ${mb(MAX_VIDEO_BYTES)}.` };
    return { ok: true, kind: "VIDEO", ext: VIDEO_TYPES[type]! };
  }
  return { ok: false, error: `“${f.name}” isn't a supported file. Use JPG, PNG, WebP, AVIF or GIF photos, or MP4, WebM or MOV videos.` };
}

export function formatBytes(n: number | null | undefined): string {
  if (!n) return "";
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
