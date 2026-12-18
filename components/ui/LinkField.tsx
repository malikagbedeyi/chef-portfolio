"use client";

import { Select, type SelectOption } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { PAGE_LINKS } from "@/lib/site-links";

const CUSTOM = "__custom__";
const NONE = "__none__";

/** "Button link": pick one of the website's pages, or type any web address. */
export function LinkField({
  value,
  onChange,
  allowEmpty = true,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  allowEmpty?: boolean;
  id?: string;
}) {
  const isPage = PAGE_LINKS.some((p) => p.href === value);
  const mode = !value && allowEmpty ? NONE : isPage ? value : CUSTOM;
  const options: SelectOption[] = [
    ...(allowEmpty ? [{ value: NONE, label: "No link" }] : []),
    ...PAGE_LINKS.map((p) => ({ value: p.href, label: p.label, description: p.href })),
    { value: CUSTOM, label: "Another web address…", description: "A page of your own, an email or a phone number" },
  ];
  return (
    <div className="flex flex-col gap-2">
      <Select
        id={id}
        value={mode}
        options={options}
        onChange={(v) => {
          if (v === NONE) onChange("");
          else if (v === CUSTOM) onChange(isPage || !value ? "https://" : value);
          else onChange(v);
        }}
      />
      {mode === CUSTOM && (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… or mailto:… or tel:…"
          aria-label="Web address"
        />
      )}
    </div>
  );
}
