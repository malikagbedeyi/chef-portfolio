"use client";

import { useRef } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/cn";

type Props = {
  value: number;
  onChange?: (value: number) => void;
  /** Shows the stars without letting anyone change them */
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  label?: string;
  id?: string;
  max?: number;
};

const SIZE = { sm: "size-4", md: "size-5", lg: "size-7" } as const;

/** 1–5 stars. Click a star, or use the arrow keys (and 1–5) when it has focus. */
export function StarRating({ value, onChange, readOnly, size = "md", label = "Star rating", id, max = 5 }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  if (readOnly || !onChange) {
    return (
      <span role="img" aria-label={`${value} out of ${max} stars`} className="inline-flex items-center gap-0.5">
        {stars.map((n) => (
          <Star key={n} aria-hidden className={cn(SIZE[size], n <= value ? "fill-amber-400 text-amber-400" : "text-border-strong/50")} />
        ))}
      </span>
    );
  }

  const set = (n: number) => {
    const next = Math.min(max, Math.max(1, n));
    onChange(next);
    refs.current[next - 1]?.focus();
  };

  return (
    <div
      id={id}
      role="radiogroup"
      aria-label={label}
      className="inline-flex items-center gap-0.5"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); set((value || 0) + 1); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); set((value || 2) - 1); }
        else if (e.key === "Home") { e.preventDefault(); set(1); }
        else if (e.key === "End") { e.preventDefault(); set(max); }
        else if (/^[1-9]$/.test(e.key) && Number(e.key) <= max) { e.preventDefault(); set(Number(e.key)); }
      }}
    >
      {stars.map((n) => (
        <button
          key={n}
          ref={(el) => { refs.current[n - 1] = el; }}
          type="button"
          role="radio"
          aria-checked={n === value}
          aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
          tabIndex={n === (value || 1) ? 0 : -1}
          onClick={() => onChange(n)}
          className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/25"
        >
          <Star className={cn(SIZE[size], "transition-colors", n <= value ? "fill-amber-400 text-amber-400" : "text-border-strong/50")} aria-hidden />
        </button>
      ))}
    </div>
  );
}
