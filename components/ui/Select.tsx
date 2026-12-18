"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Popover } from "@/components/ui/Popover";
import { fieldBase } from "@/components/ui/field-styles";
import { cn } from "@/lib/cn";

export type SelectOption = {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  /** e.g. { fontFamily } to show a font name in its own font */
  style?: CSSProperties;
  disabled?: boolean;
};

type Props = {
  value: string | null | undefined;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  invalid?: boolean;
  "aria-label"?: string;
};

/**
 * Custom-styled dropdown (never the browser's native <select> look).
 * Keyboard: Arrow keys, Enter/Space, Esc, Home/End and type-to-jump.
 */
export function Select({ value, onChange, options, placeholder = "Choose…", disabled, id, className, invalid, ...aria }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", t: 0 });
  const listId = useId();
  const current = options.find((o) => o.value === value);

  const close = useCallback(() => setOpen(false), []);
  const openList = useCallback(() => {
    const idx = Math.max(0, options.findIndex((o) => o.value === value));
    setActive(idx);
    setOpen(true);
  }, [options, value]);

  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const choose = (i: number) => {
    const o = options[i];
    if (!o || o.disabled) return;
    onChange(o.value);
    setOpen(false);
    btnRef.current?.focus();
  };

  const move = (delta: number) => {
    let i = active;
    for (let n = 0; n < options.length; n++) {
      i = (i + delta + options.length) % options.length;
      if (!options[i]?.disabled) break;
    }
    setActive(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      const now = Date.now();
      typed.current.text = now - typed.current.t > 700 ? e.key : typed.current.text + e.key;
      typed.current.t = now;
      const q = typed.current.text.toLowerCase();
      const idx = options.findIndex((o) => o.label.toLowerCase().startsWith(q));
      if (idx >= 0) setActive(idx);
    }
  };

  const triggerLabel = useMemo(() => current?.label ?? placeholder, [current, placeholder]);

  return (
    <>
      <button
        ref={btnRef}
        id={id}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-invalid={invalid || undefined}
        aria-label={aria["aria-label"]}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKeyDown}
        className={cn(fieldBase, "flex items-center justify-between gap-2 text-left", className)}
      >
        <span className={cn("flex min-w-0 items-center gap-2 truncate", !current && "text-muted/80")} style={current?.style}>
          {current?.icon}
          <span className="truncate">{triggerLabel}</span>
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      <Popover open={open} onClose={close} anchorRef={btnRef} className="p-1">
        <ul ref={listRef} id={listId} role="listbox" className="outline-none">
          {options.map((o, i) => {
            const selected = o.value === value;
            return (
              <li
                key={o.value}
                role="option"
                aria-selected={selected}
                aria-disabled={o.disabled}
                data-idx={i}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(i)}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-theme-sm px-3 py-2 text-[0.92rem]",
                  i === active && "bg-primary-soft",
                  o.disabled && "cursor-not-allowed opacity-45",
                )}
                style={o.style}
              >
                {o.icon}
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{o.label}</span>
                  {o.description && <span className="block truncate text-xs text-muted" style={{ fontFamily: "var(--font-body)" }}>{o.description}</span>}
                </span>
                {selected && <Check className="size-4 shrink-0 text-primary" aria-hidden />}
              </li>
            );
          })}
          {options.length === 0 && <li className="px-3 py-2 text-sm text-muted">Nothing to choose yet.</li>}
        </ul>
      </Popover>
    </>
  );
}
