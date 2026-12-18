"use client";

import { useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DishCard } from "@/components/site/DishCard";
import { Reveal } from "@/components/site/motion";
import type { DishView } from "@/lib/data";

/** Horizontal rail of big dish photos: drag with the mouse, swipe on a phone, or use the arrows. */
export function DishRail({ dishes }: { dishes: DishView[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false });
  const [progress, setProgress] = useState(0);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
  };
  const by = (dir: 1 | -1) => {
    const el = ref.current;
    el?.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 420), behavior: "smooth" });
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    drag.current = { down: true, startX: e.clientX, scrollLeft: ref.current?.scrollLeft ?? 0, moved: false };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.down || !ref.current) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 5) d.moved = true;
    ref.current.scrollLeft = d.scrollLeft - dx;
  };
  const up = () => {
    drag.current.down = false;
  };

  return (
    <div>
      <div
        ref={ref}
        onScroll={onScroll}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        tabIndex={0}
        role="region"
        aria-label="Signature dishes, scroll sideways"
        className="no-scrollbar -mx-5 flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pb-2 active:cursor-grabbing sm:-mx-8 sm:gap-7 sm:px-8 lg:mx-0 lg:px-0 [&_a]:select-none [&_img]:pointer-events-none"
      >
        {dishes.map((d, i) => (
          <Reveal key={d.id} delay={Math.min(i, 4) * 0.07} className="w-[76vw] max-w-[22rem] shrink-0 snap-start sm:w-[22rem]">
            <DishCard dish={d} />
          </Reveal>
        ))}
      </div>
      <div className="mt-8 flex items-center gap-5">
        <div className="h-px flex-1 bg-border" aria-hidden>
          <div className="h-px origin-left bg-accent transition-transform duration-200" style={{ transform: `scaleX(${0.12 + progress * 0.88})` }} />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => by(-1)} aria-label="Previous dishes" className="grid size-11 place-items-center rounded-full border border-border-strong/60 transition hover:border-text hover:bg-text hover:text-background">
            <ArrowLeft className="size-[1.1rem]" />
          </button>
          <button type="button" onClick={() => by(1)} aria-label="Next dishes" className="grid size-11 place-items-center rounded-full border border-border-strong/60 transition hover:border-text hover:bg-text hover:text-background">
            <ArrowRight className="size-[1.1rem]" />
          </button>
        </div>
      </div>
    </div>
  );
}
