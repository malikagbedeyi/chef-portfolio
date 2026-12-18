import { ImageOff } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import type { MediaView } from "@/lib/media";

/** The website's address without "https://", for the previews. */
export function siteDomain(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (!raw) return "yourwebsite.com";
  try {
    return new URL(raw).host;
  } catch {
    return raw.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  }
}

/** Like a link preview in WhatsApp or Facebook. */
export function SharePreview({ title, description, image }: { title: string; description: string; image: MediaView | null }) {
  return (
    <div className="w-full max-w-[26rem] overflow-hidden rounded-theme border border-border bg-surface shadow-sm" aria-label="Preview of a shared link">
      <div className="relative aspect-[1200/630] w-full bg-border/60">
        {image ? (
          <MediaImage media={image} alt="" sizes="420px" />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-muted/70">
            <span className="flex flex-col items-center gap-1 text-xs">
              <ImageOff className="size-6" aria-hidden /> No share image yet
            </span>
          </div>
        )}
      </div>
      <div className="border-t border-border bg-background px-3.5 py-2.5">
        <p className="truncate text-[0.7rem] uppercase tracking-wide text-muted">{siteDomain()}</p>
        <p className="mt-0.5 line-clamp-2 text-[0.92rem] font-semibold leading-snug text-text">{title || "Your title appears here"}</p>
        <p className="mt-0.5 line-clamp-2 text-[0.8rem] leading-snug text-muted">{description || "Your description appears here."}</p>
      </div>
    </div>
  );
}

/** Like a result on Google. */
export function GooglePreview({ title, description }: { title: string; description: string }) {
  const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
  return (
    <div className="w-full max-w-[36rem] rounded-theme border border-border bg-surface px-4 py-3.5 shadow-sm" aria-label="Preview of a Google result">
      <p className="truncate text-[0.8rem] text-text-soft">{siteDomain()}</p>
      <p className="mt-0.5 text-[1.12rem] leading-snug text-[#1a0dab]">{clip(title || "Your title appears here", 62)}</p>
      <p className="mt-0.5 text-[0.84rem] leading-snug text-text-soft">{clip(description || "Your description appears here.", 165)}</p>
    </div>
  );
}
