import Image from "next/image";
import { CloudImage } from "@/components/ui/CloudImage";
import { isCloudinaryUrl } from "@/lib/image-loader";
import { Play } from "lucide-react";
import { objectPosition, type MediaView } from "@/lib/media";
import { cn } from "@/lib/cn";

type Props = {
  media: Pick<MediaView, "url" | "alt" | "focalX" | "focalY" | "width" | "height">;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Override the alt text (e.g. decorative images use "") */
  alt?: string;
  /** Fill the parent (parent must be position: relative) — default */
  fill?: boolean;
  quality?: number;
};

/** next/image with the focal point from the Media Library applied as object-position. */
export function MediaImage({ media, sizes = "100vw", priority, className, alt, fill = true, quality }: Props) {
  const common = { src: media.url, alt: alt ?? media.alt, sizes, priority, quality, style: { objectPosition: objectPosition(media) } } as const;
  const Img = isCloudinaryUrl(media.url) ? CloudImage : Image;
  if (fill || !media.width || !media.height) {
    return <Img {...common} fill className={cn("object-cover", className)} />;
  }
  return <Img {...common} width={media.width} height={media.height} className={cn("object-cover", className)} />;
}

/** Small square-ish preview used in dashboard lists and pickers (image, or video poster with a play badge). */
export function MediaThumb({
  media,
  className,
  sizes = "160px",
}: {
  media: Pick<MediaView, "kind" | "url" | "posterUrl" | "alt" | "focalX" | "focalY" | "width" | "height"> | null | undefined;
  className?: string;
  sizes?: string;
}) {
  const src = media ? (media.kind === "VIDEO" ? media.posterUrl : media.url) : null;
  return (
    <div className={cn("relative shrink-0 overflow-hidden rounded-theme-sm bg-border/60", className)}>
      {src && media ? (
        isCloudinaryUrl(src) ? (
          <CloudImage src={src} alt={media.alt} fill sizes={sizes} className="object-cover" style={{ objectPosition: objectPosition(media) }} />
        ) : (
          <Image src={src} alt={media.alt} fill sizes={sizes} className="object-cover" style={{ objectPosition: objectPosition(media) }} />
        )
      ) : (
        <div className="absolute inset-0 grid place-items-center text-muted/60" aria-hidden>
          {media?.kind === "VIDEO" ? <Play className="size-6" /> : <span className="text-xs">No photo</span>}
        </div>
      )}
      {media?.kind === "VIDEO" && (
        <span className="absolute bottom-1 left-1 grid size-5 place-items-center rounded-full bg-black/65 text-white" aria-label="Video">
          <Play className="size-3 fill-current" />
        </span>
      )}
    </div>
  );
}
