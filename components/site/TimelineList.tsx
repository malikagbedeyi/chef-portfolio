"use client";

import { useRef } from "react";
import { motion, useInView, useScroll, useSpring } from "motion/react";
import { MediaImage } from "@/components/ui/MediaImage";
import { useMotionAllowed } from "@/components/site/motion";
import type { TimelineView } from "@/lib/data";
import { cn } from "@/lib/cn";

function Entry({ e, i }: { e: TimelineView; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const seen = useInView(ref, { once: true, margin: "-40% 0px -40% 0px" });
  const allowed = useMotionAllowed();
  const right = i % 2 === 1;
  return (
    <li ref={ref} className="relative grid gap-4 pl-12 md:grid-cols-2 md:gap-20 md:pl-0">
      {/* year marker sitting on the line */}
      <span
        aria-hidden
        className={cn(
          "absolute left-[0.7rem] top-2 z-10 size-3.5 -translate-x-1/2 rounded-full border-2 transition-colors duration-700 md:left-1/2",
          seen ? "border-accent bg-accent" : "border-border-strong bg-background",
        )}
      />
      <motion.div
        initial={{ opacity: 0, y: allowed ? 30 : 0 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={cn(right ? "md:col-start-2" : "md:col-start-1 md:text-right")}
      >
        <p className="font-heading text-[2.6rem] leading-none text-accent sm:text-[3.2rem]">{e.year}</p>
        <h3 className="mt-3 text-[1.5rem] sm:text-[1.8rem]">{e.title}</h3>
        {e.place && <p className="mt-1 text-sm font-semibold uppercase tracking-[0.12em] text-muted">{e.place}</p>}
        <p className="mt-3 leading-relaxed text-text-soft">{e.description}</p>
        {e.media && (
          <div className={cn("relative mt-5 aspect-[16/10] w-full max-w-xs overflow-hidden rounded-theme", !right && "md:ml-auto")}>
            <MediaImage media={e.media} sizes="320px" />
          </div>
        )}
      </motion.div>
    </li>
  );
}

/** Vertical line with year markers; the line fills in as you scroll down. */
export function TimelineList({ entries }: { entries: TimelineView[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const allowed = useMotionAllowed();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 65%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  return (
    <div className="relative">
      <div className="absolute bottom-0 left-[0.7rem] top-0 w-px -translate-x-1/2 bg-border md:left-1/2" aria-hidden>
        <motion.div className="h-full w-px origin-top bg-accent" style={{ scaleY: allowed ? fill : 1 }} />
      </div>
      <ol ref={ref} className="space-y-16 md:space-y-24">
        {entries.map((e, i) => (
          <Entry key={e.id} e={e} i={i} />
        ))}
      </ol>
    </div>
  );
}
