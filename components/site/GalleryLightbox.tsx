"use client";

import Lightbox, { type Slide } from "yet-another-react-lightbox";
import Video from "yet-another-react-lightbox/plugins/video";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import type { GalleryItemView } from "@/lib/data";

function toSlide(g: GalleryItemView): Slide {
  const m = g.media;
  if (m.kind === "VIDEO") {
    return {
      type: "video",
      title: g.title ?? undefined,
      poster: m.posterUrl ?? undefined,
      width: m.width ?? 1920,
      height: m.height ?? 1080,
      sources: [{ src: m.url, type: m.url.endsWith(".webm") ? "video/webm" : "video/mp4" }],
      autoPlay: true,
      loop: true,
    } as Slide;
  }
  return { src: m.url, alt: m.alt, title: g.title ?? undefined, width: m.width ?? undefined, height: m.height ?? undefined };
}

/** Full-screen viewer. Photos and videos (videos play right inside it). Arrow keys and swipe to move. */
export default function GalleryLightbox({ items, index, onClose }: { items: GalleryItemView[]; index: number; onClose: () => void }) {
  return (
    <Lightbox
      open={index >= 0}
      index={Math.max(index, 0)}
      close={onClose}
      slides={items.map(toSlide)}
      plugins={[Video, Captions]}
      controller={{ closeOnBackdropClick: true }}
      carousel={{ finite: false, preload: 2 }}
      captions={{ descriptionTextAlign: "center" }}
      styles={{ container: { backgroundColor: "rgba(12, 10, 8, 0.94)" } }}
    />
  );
}
