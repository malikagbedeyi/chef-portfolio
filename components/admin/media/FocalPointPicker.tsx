"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { Crosshair } from "lucide-react";
import type { MediaView } from "@/lib/media";
import { cn } from "@/lib/cn";

type Still = Pick<MediaView, "url" | "width" | "height"> & { alt?: string };

const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n * 10) / 10));

/**
 * Click or drag on the picture to choose the part that must always stay in view when it is cropped.
 * Also works with the keyboard: arrow keys move the point (hold Shift for bigger steps).
 */
export function FocalPointPicker({ image, x, y, onChange }: { image: Still; x: number; y: number; onChange: (x: number, y: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const ratio = image.width && image.height ? image.width / image.height : 4 / 3;

  const setFromEvent = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || r.width === 0 || r.height === 0) return;
    onChange(clamp(((e.clientX - r.left) / r.width) * 100), clamp(((e.clientY - r.top) / r.height) * 100));
  };

  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const move: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const d = move[e.key];
    if (!d) return;
    e.preventDefault();
    onChange(clamp(x + d[0]), clamp(y + d[1]));
  };

  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label="Focal point. Click or drag on the picture, or use the arrow keys."
      aria-valuetext={`${Math.round(x)} percent from the left, ${Math.round(y)} percent from the top`}
      aria-valuenow={Math.round(x)}
      aria-valuemin={0}
      aria-valuemax={100}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        setFromEvent(e);
      }}
      onPointerMove={(e) => dragging.current && setFromEvent(e)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      style={{ aspectRatio: String(ratio), maxWidth: `${26 * ratio}rem` }}
      className={cn("relative mx-auto w-full max-w-full cursor-crosshair touch-none select-none overflow-hidden rounded-theme border border-border bg-border/50 outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30")}
    >
      <Image src={image.url} alt="" fill sizes="(max-width: 640px) 100vw, 640px" draggable={false} className="pointer-events-none object-contain" />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-white/70 mix-blend-difference" style={{ left: `${x}%` }} />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 h-px bg-white/70 mix-blend-difference" style={{ top: `${y}%` }} />
      <span
        aria-hidden
        className="pointer-events-none absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-primary/80 text-white shadow-[0_0_0_2px_rgba(0,0,0,0.35)]"
        style={{ left: `${x}%`, top: `${y}%` }}
      >
        <Crosshair className="size-4" />
      </span>
    </div>
  );
}

const SHAPES = [
  { key: "wide", label: "Wide", note: "16:9", cls: "aspect-video" },
  { key: "square", label: "Square", note: "1:1", cls: "aspect-square" },
  { key: "tall", label: "Tall", note: "3:4", cls: "aspect-[3/4]" },
] as const;

/** Shows how the picture looks when it is cropped to three common shapes with the chosen focal point. */
export function CropPreviews({ image, x, y }: { image: Pick<MediaView, "url">; x: number; y: number }) {
  return (
    <ul className="flex flex-wrap items-end gap-3" aria-label="How your picture looks when it is cropped">
      {SHAPES.map((s) => (
        <li key={s.key} className="flex flex-col gap-1">
          <div className={cn("relative h-[5.5rem] overflow-hidden rounded-theme-sm border border-border bg-border/50 sm:h-28", s.cls)}>
            <Image src={image.url} alt="" fill sizes="200px" className="object-cover" style={{ objectPosition: `${x}% ${y}%` }} />
          </div>
          <span className="text-xs text-muted">
            {s.label} <span className="opacity-70">({s.note})</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
