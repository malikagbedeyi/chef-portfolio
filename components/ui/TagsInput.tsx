"use client";

import { useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { fieldBase } from "@/components/ui/field-styles";
import { cn } from "@/lib/cn";

type Props = {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  /** Quick-add chips below the box, e.g. dietary tags */
  suggestions?: string[];
  id?: string;
  maxItems?: number;
};

/** Type a word and press Enter (or comma) to add a chip. */
export function TagsInput({ value, onChange, placeholder = "Type and press Enter", suggestions = [], id, maxItems = 30 }: Props) {
  const [text, setText] = useState("");
  const add = (raw: string) => {
    const t = raw.trim();
    if (!t || value.some((v) => v.toLowerCase() === t.toLowerCase()) || value.length >= maxItems) return;
    onChange([...value, t]);
    setText("");
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(text);
    } else if (e.key === "Backspace" && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  };
  const remaining = suggestions.filter((s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()));
  return (
    <div className="flex flex-col gap-2">
      <div className={cn(fieldBase, "flex flex-wrap items-center gap-1.5 py-2")}>
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full bg-primary-soft py-0.5 pl-2.5 pr-1 text-[0.82rem] font-semibold text-primary">
            {t}
            <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((v) => v !== t))} className="rounded-full p-0.5 hover:bg-primary/15">
              <X className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          onBlur={() => add(text)}
          placeholder={value.length ? "" : placeholder}
          className="min-w-[8ch] flex-1 bg-transparent py-0.5 outline-none placeholder:text-muted/70"
        />
      </div>
      {remaining.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {remaining.map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="rounded-full border border-dashed border-border-strong/50 px-2.5 py-0.5 text-[0.8rem] text-muted transition hover:border-primary hover:text-primary">
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
