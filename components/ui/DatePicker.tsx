"use client";

import { useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Popover } from "@/components/ui/Popover";
import { fieldBase } from "@/components/ui/field-styles";
import { cn } from "@/lib/cn";

type Props = {
  /** "YYYY-MM-DD" or "" */
  value: string;
  onChange: (value: string) => void;
  /** Earliest allowed day, "YYYY-MM-DD". Use todayString() to block the past. */
  min?: string;
  placeholder?: string;
  id?: string;
  invalid?: boolean;
  disabled?: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");
const toStr = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
export function todayString(): string {
  const t = new Date();
  return toStr(t.getFullYear(), t.getMonth(), t.getDate());
}
function parse(s: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? { y: +m[1]!, m: +m[2]! - 1, d: +m[3]! } : null;
}
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function formatDate(s: string): string {
  const p = parse(s);
  if (!p) return "";
  return new Date(p.y, p.m, p.d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
}

/** Custom calendar popover (no browser date input). Past days can be blocked with `min`. */
export function DatePicker({ value, onChange, min, placeholder = "Choose a date", id, invalid, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const sel = parse(value);
  const base = sel ?? parse(min ?? "") ?? parse(todayString())!;
  const [view, setView] = useState({ y: base.y, m: base.m });

  const cells = useMemo(() => {
    const first = new Date(view.y, view.m, 1);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const count = new Date(view.y, view.m + 1, 0).getDate();
    return [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)] as (number | null)[];
  }, [view]);

  const shift = (delta: number) => setView((v) => {
    const d = new Date(v.y, v.m + delta, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const today = todayString();

  return (
    <div ref={ref} className="relative">
      {/* aria-invalid drives the red border in fieldBase, so it stays on this trigger button */}
      {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props */}
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        onClick={() => {
          if (!open && sel) setView({ y: sel.y, m: sel.m });
          setOpen((o) => !o);
        }}
        className={cn(fieldBase, "flex items-center justify-between gap-2 text-left")}
      >
        <span className={cn(!value && "text-muted/80")}>{value ? formatDate(value) : placeholder}</span>
        <CalendarDays className="size-4 shrink-0 text-muted" aria-hidden />
      </button>
      {value && !disabled && (
        <button type="button" aria-label="Clear date" onClick={() => onChange("")} className="absolute right-9 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-border/70 hover:text-text">
          <X className="size-3.5" />
        </button>
      )}
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={ref} matchWidth={false} minWidth={300} role="dialog" className="p-3">
        <div className="mb-2 flex items-center justify-between">
          <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="rounded-full p-2 hover:bg-border/70"><ChevronLeft className="size-4" /></button>
          <div className="text-[0.95rem] font-semibold">{MONTHS[view.m]} {view.y}</div>
          <button type="button" onClick={() => shift(1)} aria-label="Next month" className="rounded-full p-2 hover:bg-border/70"><ChevronRight className="size-4" /></button>
        </div>
        <div className="grid grid-cols-7 gap-0.5 text-center text-[0.72rem] font-semibold uppercase tracking-wide text-muted">
          {DAYS.map((d) => <div key={d} className="py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {cells.map((d, i) => {
            if (d === null) return <div key={`e${i}`} />;
            const s = toStr(view.y, view.m, d);
            const blocked = !!min && s < min;
            const selected = s === value;
            return (
              <button
                key={s}
                type="button"
                disabled={blocked}
                aria-label={formatDate(s)}
                aria-pressed={selected}
                onClick={() => {
                  onChange(s);
                  setOpen(false);
                }}
                className={cn(
                  "aspect-square rounded-theme-sm text-[0.9rem] transition",
                  selected ? "bg-primary font-semibold text-on-primary" : "hover:bg-primary-soft",
                  s === today && !selected && "ring-1 ring-accent",
                  blocked && "cursor-not-allowed text-muted/40 hover:bg-transparent",
                )}
              >
                {d}
              </button>
            );
          })}
        </div>
      </Popover>
    </div>
  );
}
