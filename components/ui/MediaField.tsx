"use client";

import { useState } from "react";
import { ImagePlus, Replace, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MediaPicker } from "@/components/ui/MediaPicker";
import { MediaThumb } from "@/components/ui/MediaImage";
import { Field } from "@/components/ui/Field";
import { Controller, get, useFormContext } from "react-hook-form";
import type { MediaView } from "@/lib/media";

type Props = {
  value: MediaView | null;
  onChange: (m: MediaView | null) => void;
  accept?: ("IMAGE" | "VIDEO")[];
  label?: string;
  help?: string;
  error?: string;
  /** Preview box shape */
  shape?: "wide" | "square" | "portrait";
  emptyText?: string;
};

const SHAPE = { wide: "aspect-video w-full max-w-[22rem]", square: "aspect-square w-40", portrait: "aspect-[3/4] w-40" } as const;

/** A photo/video chooser: preview, "Choose", "Change", "Remove". Opens the Media Library. */
export function MediaField({ value, onChange, accept = ["IMAGE"], label, help, error, shape = "wide", emptyText }: Props) {
  const [open, setOpen] = useState(false);
  const noun = accept.length === 2 ? "photo or video" : accept[0] === "VIDEO" ? "video" : "photo";
  return (
    <Field label={label} help={help} error={error}>
      <div className="flex flex-wrap items-start gap-4">
        <div className={`relative ${SHAPE[shape]}`}>
          {value ? (
            <MediaThumb media={value} className="absolute! inset-0 rounded-theme" sizes="360px" />
          ) : (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 rounded-theme border-2 border-dashed border-border-strong/40 bg-surface text-sm text-muted transition hover:border-primary hover:text-primary"
            >
              <ImagePlus className="size-6" aria-hidden />
              {emptyText ?? `Choose a ${noun}`}
            </button>
          )}
        </div>
        {value && (
          <div className="flex flex-col items-start gap-2">
            <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
              <Replace className="size-4" /> Change {noun}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onChange(null)}>
              <Trash2 className="size-4" /> Remove
            </Button>
            {value.alt === "" && <p className="max-w-[16rem] text-xs text-amber-700">This {noun} has no description yet. Add one in the Media Library so it works for everyone.</p>}
          </div>
        )}
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} onSelect={onChange} accept={accept} selectedId={value?.id} title={`Choose a ${noun}`} />
    </Field>
  );
}

/**
 * Same control for react-hook-form: the form stores the media id (string | null),
 * `initial` is the media already attached (so a preview can be shown).
 */
export function MediaFormField({ name, initial, ...rest }: Omit<Props, "value" | "onChange" | "error"> & { name: string; initial: MediaView | null }) {
  const [view, setView] = useState<MediaView | null>(initial);
  const { control, formState } = useFormContext();
  const error = (get(formState.errors, name) as { message?: string } | undefined)?.message;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <MediaField
          {...rest}
          value={view}
          error={error}
          onChange={(m) => {
            setView(m);
            field.onChange(m?.id ?? null);
          }}
        />
      )}
    />
  );
}
