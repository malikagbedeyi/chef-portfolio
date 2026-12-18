"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import { useMotionAllowed } from "@/components/site/motion";
import type { TestimonialView } from "@/lib/data";
import { cn } from "@/lib/cn";

function Stars({ n, className }: { n: number; className?: string }) {
  return (
    <div className={cn("flex gap-0.5 text-accent", className)} role="img" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn("size-4", i < n ? "fill-current" : "opacity-25")} aria-hidden />
      ))}
    </div>
  );
}

function Person({ t, light }: { t: TestimonialView; light?: boolean }) {
  return (
    <div className="flex items-center gap-4">
      {t.avatar && (
        <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-border">
          <MediaImage media={t.avatar} sizes="48px" alt="" />
        </span>
      )}
      <div className="text-left">
        <p className="font-semibold">{t.author}</p>
        {t.role && <p className={cn("text-sm", light ? "text-on-primary/70" : "text-muted")}>{t.role}</p>}
      </div>
    </div>
  );
}

/** Calm, auto-advancing quotes with a big quote mark. Pauses on hover or focus, and when motion is off. */
export function TestimonialCarousel({ items, light }: { items: TestimonialView[]; light: boolean }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const allowed = useMotionAllowed();
  const n = items.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (!allowed || paused || n < 2) return;
    const t = setInterval(() => go(1), 7000);
    return () => clearInterval(t);
  }, [allowed, paused, n, go]);

  const t = items[i]!;
  return (
    <div
      className="mx-auto max-w-4xl text-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Quote className={cn("mx-auto size-14 rotate-180 sm:size-16", light ? "text-on-primary/35" : "text-accent/70")} aria-hidden />
      <div aria-live="polite" className="relative mt-4 min-h-[16rem] sm:min-h-[13rem]">
        <AnimatePresence mode="wait">
          <motion.figure
            key={t.id}
            initial={{ opacity: 0, y: allowed ? 16 : 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: allowed ? -10 : 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <Stars n={t.rating} className="mb-5" />
            <blockquote className="font-heading text-[1.6rem] leading-[1.35] sm:text-[2.1rem]">{t.quote}</blockquote>
            <figcaption className="mt-8">
              <Person t={t} light={light} />
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      {n > 1 && (
        <div className="mt-8 flex items-center justify-center gap-6">
          <button type="button" onClick={() => go(-1)} aria-label="Previous review" className="grid size-11 place-items-center rounded-full border border-current/25 transition hover:bg-current/10">
            <ArrowLeft className="size-[1.1rem]" />
          </button>
          <div className="flex gap-2" role="tablist" aria-label="Choose a review">
            {items.map((x, idx) => (
              <button key={x.id} role="tab" aria-selected={idx === i} aria-label={`Review ${idx + 1}`} onClick={() => setI(idx)} className={cn("h-2 rounded-full transition-all", idx === i ? "w-7 bg-accent" : "w-2 bg-current/25 hover:bg-current/45")} />
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label="Next review" className="grid size-11 place-items-center rounded-full border border-current/25 transition hover:bg-current/10">
            <ArrowRight className="size-[1.1rem]" />
          </button>
        </div>
      )}
    </div>
  );
}

export function TestimonialCard({ t, light }: { t: TestimonialView; light?: boolean }) {
  return (
    <figure className={cn("flex h-full flex-col rounded-theme-lg border p-8", light ? "border-on-primary/20 bg-on-primary/5" : "border-border bg-surface")}>
      <Stars n={t.rating} />
      <blockquote className="mt-5 flex-1 font-heading text-[1.3rem] leading-snug">“{t.quote}”</blockquote>
      <figcaption className="mt-7 border-t border-current/10 pt-5">
        <Person t={t} light={light} />
      </figcaption>
    </figure>
  );
}
