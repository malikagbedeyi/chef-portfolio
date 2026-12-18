"use client";

import { cn } from "@/lib/cn";

export function Slider({
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
  label,
  format,
  className,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  format?: (v: number) => string;
  className?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 flex-1 cursor-pointer appearance-none rounded-full accent-primary"
        style={{ background: `linear-gradient(to right, var(--color-primary) ${pct}%, color-mix(in oklab, var(--color-border-strong) 50%, transparent) ${pct}%)` }}
      />
      <span className="w-14 text-right text-sm tabular-nums text-muted">{format ? format(value) : value}</span>
    </div>
  );
}
