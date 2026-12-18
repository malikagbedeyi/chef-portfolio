"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TabItem = { value: string; label: string; icon?: ReactNode; badge?: string | number };

type Props = {
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  label?: string;
};

/** Underlined tabs. Pair with a <div role="tabpanel" id={`panel-${value}`}> for each tab. */
export function Tabs({ tabs, value, onChange, className, label = "Sections" }: Props) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKey = (e: KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.value === value);
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
    else return;
    e.preventDefault();
    const next = tabs[n]!;
    onChange(next.value);
    refs.current[next.value]?.focus();
  };
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKey} className={cn("no-scrollbar flex gap-1 overflow-x-auto border-b border-border", className)}>
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            ref={(el) => { refs.current[t.value] = el; }}
            role="tab"
            id={`tab-${t.value}`}
            aria-selected={active}
            aria-controls={`panel-${t.value}`}
            tabIndex={active ? 0 : -1}
            type="button"
            onClick={() => onChange(t.value)}
            className={cn(
              "relative flex shrink-0 items-center gap-2 px-4 py-3 text-[0.92rem] font-semibold transition-colors",
              active ? "text-primary" : "text-muted hover:text-text",
            )}
          >
            {t.icon}
            {t.label}
            {t.badge !== undefined && <span className="rounded-full bg-primary-soft px-1.5 text-xs text-primary">{t.badge}</span>}
            {active && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded bg-primary" />}
          </button>
        );
      })}
    </div>
  );
}
