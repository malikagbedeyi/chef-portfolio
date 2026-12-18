"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { SectionArt } from "@/components/admin/pages/SectionArt";
import { SECTION_DEFS, SECTION_TYPE_KEYS, type SectionTypeKey } from "@/lib/sections";
import { cn } from "@/lib/cn";

/** "Add a section": one card per kind of section, with a little picture and a plain description. */
export function AddSectionDialog({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (type: SectionTypeKey) => Promise<void> }) {
  const [busy, setBusy] = useState<SectionTypeKey | null>(null);

  async function pick(type: SectionTypeKey) {
    if (busy) return;
    setBusy(type);
    try {
      await onPick(type);
    } finally {
      setBusy(null);
    }
  }

  return (
    <Dialog open={open} onClose={busy ? () => undefined : onClose} title="Add a section" description="Choose what you'd like to add. It goes to the bottom of the page, and you can drag it wherever you want." size="lg">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {SECTION_TYPE_KEYS.map((type) => {
          const meta = SECTION_DEFS[type].meta;
          return (
            <li key={type}>
              <button
                type="button"
                onClick={() => void pick(type)}
                disabled={!!busy}
                className={cn(
                  "group relative flex h-full w-full flex-col gap-2 rounded-theme border border-border bg-surface p-2 text-left transition hover:border-primary hover:shadow-md focus-visible:border-primary disabled:opacity-60",
                  busy === type && "border-primary",
                )}
              >
                <SectionArt type={type} className="h-auto w-full border border-border" />
                <span className="px-1 pb-1">
                  <span className="block text-[0.9rem] font-semibold leading-snug">{meta.label}</span>
                  <span className="mt-0.5 block text-[0.78rem] leading-snug text-muted">{meta.description}</span>
                </span>
                {busy === type && (
                  <span className="absolute inset-0 grid place-items-center rounded-theme bg-surface/70">
                    <Loader2 className="size-6 animate-spin text-primary" aria-label="Adding…" />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}
