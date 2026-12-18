/** The shape the site and the dashboard use for a Media row. Plain data, safe to pass to client components. */

export type MediaView = {
  id: string;
  kind: "IMAGE" | "VIDEO";
  provider: "CLOUDINARY" | "LOCAL" | "EXTERNAL";
  url: string;
  posterUrl: string | null;
  alt: string;
  caption: string | null;
  credit: string | null;
  width: number | null;
  height: number | null;
  duration: number | null;
  focalX: number;
  focalY: number;
};

/** Prisma `select` that matches MediaView (keeps cached payloads small). */
export const mediaSelect = {
  id: true,
  kind: true,
  provider: true,
  url: true,
  posterUrl: true,
  alt: true,
  caption: true,
  credit: true,
  width: true,
  height: true,
  duration: true,
  focalX: true,
  focalY: true,
} as const;

type MediaRow = {
  id: string;
  kind: "IMAGE" | "VIDEO";
  provider: "CLOUDINARY" | "LOCAL" | "EXTERNAL";
  url: string;
  posterUrl: string | null;
  alt: string;
  caption: string | null;
  credit: string | null;
  width: number | null;
  height: number | null;
  duration: number | null;
  focalX: number;
  focalY: number;
};

/** First-frame still of a Cloudinary video. */
export function cloudinaryPoster(url: string): string {
  return url
    .replace("/video/upload/", "/video/upload/so_0,f_jpg,q_auto,w_1920/")
    .replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, ".jpg");
}

/**
 * Web-friendly sources for a video.
 * Cloudinary uploads (often big phone clips, .mov or HEVC) are re-encoded by Cloudinary to MP4 (H.264),
 * which every browser plays, at a sensible size: phones get a smaller 720px file, larger screens 1280px.
 * Other videos (the demo files in /public) are served as they are.
 */
export function videoSources(m: Pick<MediaView, "provider" | "url">): { src: string; media?: string }[] {
  if (m.provider === "CLOUDINARY" && m.url.includes("/video/upload/")) {
    const at = (w: number) =>
      m.url
        .replace("/video/upload/", `/video/upload/vc_auto,q_auto,w_${w},c_limit/`)
        .replace(/\.(mp4|webm|mov|m4v|avi|mkv)(\?.*)?$/i, ".mp4");
    return [{ src: at(720), media: "(max-width: 767px)" }, { src: at(1280) }];
  }
  return [{ src: m.url }];
}

export function toMediaView(m: MediaRow | null | undefined): MediaView | null {
  if (!m) return null;
  const posterUrl =
    m.kind === "VIDEO" ? (m.posterUrl ?? (m.provider === "CLOUDINARY" ? cloudinaryPoster(m.url) : null)) : null;
  return {
    id: m.id,
    kind: m.kind,
    provider: m.provider,
    url: m.url,
    posterUrl,
    alt: m.alt,
    caption: m.caption,
    credit: m.credit,
    width: m.width,
    height: m.height,
    duration: m.duration,
    focalX: m.focalX,
    focalY: m.focalY,
  };
}

export function objectPosition(m: Pick<MediaView, "focalX" | "focalY"> | null | undefined): string {
  return m ? `${m.focalX}% ${m.focalY}%` : "50% 50%";
}

/** Thumbnail URL for dashboard lists (image itself, or the video poster). */
export function mediaThumb(m: Pick<MediaView, "kind" | "url" | "posterUrl"> | null | undefined): string | null {
  if (!m) return null;
  return m.kind === "VIDEO" ? m.posterUrl : m.url;
}
