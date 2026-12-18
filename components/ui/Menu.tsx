"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { Popover } from "@/components/ui/Popover";
import { cn } from "@/lib/cn";

export type MenuItem = {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  danger?: boolean;
  hidden?: boolean;
  disabled?: boolean;
};

/** The "…" menu at the end of a list row: Edit / Duplicate / Delete. */
export function Menu({ items, label = "More actions", className }: { items: MenuItem[]; label?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const visible = items.filter((i) => !i.hidden);
  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className={cn("rounded-full p-2 text-muted transition hover:bg-border/70 hover:text-text", className)}
      >
        <MoreHorizontal className="size-5" />
      </button>
      <Popover open={open} onClose={close} anchorRef={ref} matchWidth={false} align="end" minWidth={180} role="menu" className="p-1">
        {visible.map((i) => (
          <button
            key={i.label}
            type="button"
            role="menuitem"
            disabled={i.disabled}
            onClick={() => {
              setOpen(false);
              i.onSelect();
            }}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-theme-sm px-3 py-2 text-left text-[0.9rem] transition hover:bg-primary-soft disabled:opacity-45",
              i.danger && "text-red-700 hover:bg-red-50",
            )}
          >
            {i.icon}
            {i.label}
          </button>
        ))}
      </Popover>
    </>
  );
}
