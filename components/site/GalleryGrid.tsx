"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import { Reveal, useMotionAllowed } from "@/components/site/motion";
import type { GalleryItemView } from "@/lib/data";
import { cn } from "@/lib/cn";

const GalleryLightbox = dynamic(() => import("@/components/site/GalleryLightbox"), { ssr: false });

type Cat = { id: string; name: string; slug: string };

/** Masonry gallery with category filters. Click any tile to open it full-screen (videos play there). */
export function GalleryGrid({ items, categories, showFilters }: { items: GalleryItemView[]; categories: Cat[]; showFilters: boolean }) {
  const [active, setActive] = useState("all");
  const [open, setOpen] = useState(-1);
  const allowed = useMotionAllowed();
  const usedCats = categories.filter((c) => items.some((i) => i.category?.slug === c.slug));
  const shown = useMemo(() => (active === "all" ? items : items.filter((i) => i.category?.slug === active)), [items, active]);

  return (
    <div>
      {showFilters && usedCats.length > 0 && (
        <Reveal className="-mx-5 mb-10 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0">
          <div role="tablist" aria-label="Filter the gallery" className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
            {[{ slug: "all", name: "All" }, ...usedCats].map((c) => (
              <button
                key={c.slug}
                role="tab"
                aria-selected={active === c.slug}
                onClick={() => setActive(c.slug)}
                className={cn("rounded-full border px-5 py-2 text-sm font-semibold transition", active === c.slug ? "border-primary bg-primary text-on-primary" : "border-border-strong/60 hover:border-text")}
              >
                {c.name}
              </button>
            ))}
          </div>
        </Reveal>
      )}
      <div className="columns-2 gap-3 sm:gap-5 md:columns-3 lg:columns-4">
        <AnimatePresence mode="popLayout">
          {shown.map((g, i) => {
            const ratio = g.media.width && g.media.height ? g.media.width / g.media.height : 4 / 5;
            return (
              <motion.div
                key={g.id}
                layout={allowed}
                initial={{ opacity: 0, scale: allowed ? 0.96 : 1 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "0px 0px -6% 0px" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, delay: allowed ? (i % 4) * 0.05 : 0 }}
                className="mb-3 break-inside-avoid sm:mb-5"
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={`${g.media.kind === "VIDEO" ? "Play video" : "Open photo"}: ${g.title || g.media.alt || "gallery item"}`}
                  className="group relative block w-full overflow-hidden rounded-theme bg-border"
                  style={{ aspectRatio: Math.min(Math.max(ratio, 0.66), 1.6) }}
                >
                  <MediaImage
                    media={{ ...g.media, url: g.media.kind === "VIDEO" ? (g.media.posterUrl ?? g.media.url) : g.media.url }}
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden />
                  {g.media.kind === "VIDEO" && (
                    <span className="absolute left-3 top-3 grid size-9 place-items-center rounded-full bg-black/55 text-white backdrop-blur" aria-hidden>
                      <Play className="size-4 fill-current" />
                    </span>
                  )}
                  {g.title && (
                    <span className="absolute inset-x-0 bottom-0 translate-y-2 p-3.5 text-left text-sm font-semibold text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                      {g.title}
                    </span>
                  )}
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      {open >= 0 && <GalleryLightbox items={shown} index={open} onClose={() => setOpen(-1)} />}
    </div>
  );
}
