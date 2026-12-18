"use client";

import { useEffect, useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { Popover } from "@/components/ui/Popover";
import { fieldBase } from "@/components/ui/field-styles";
import { isHex } from "@/lib/theme";
import { cn } from "@/lib/cn";

type Props = { value: string; onChange: (hex: string) => void; label: string; id?: string; className?: string };

/** Colour swatch + hex box + picker. */
export function ColorField({ value, onChange, label, id, className }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value);
  const ref = useRef<HTMLDivElement>(null);
  // Keep the typed text in step with the colour chosen elsewhere (picker, presets).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setText(value), [value]);

  const commit = (v: string) => {
    let hex = v.trim();
    if (!hex.startsWith("#")) hex = `#${hex}`;
    if (isHex(hex)) onChange(hex.toUpperCase());
  };

  return (
    <div ref={ref} className={cn("flex items-center gap-2", className)}>
      <button
        type="button"
        aria-label={`${label}: pick a colour`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="size-11 shrink-0 rounded-theme-sm border border-border-strong/40 shadow-inner transition hover:scale-[1.04]"
        style={{ background: isHex(value) ? value : "#ffffff" }}
      />
      <input
        id={id}
        value={text}
        spellCheck={false}
        maxLength={7}
        aria-label={`${label} (hex code)`}
        aria-invalid={!isHex(text) || undefined}
        onChange={(e) => {
          setText(e.target.value);
          commit(e.target.value);
        }}
        onBlur={() => setText(value)}
        className={cn(fieldBase, "font-mono uppercase tracking-wide")}
      />
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={ref} matchWidth={false} minWidth={260} className="p-3">
        <HexColorPicker color={isHex(value) ? value : "#ffffff"} onChange={(c) => onChange(c.toUpperCase())} />
      </Popover>
    </div>
  );
}
