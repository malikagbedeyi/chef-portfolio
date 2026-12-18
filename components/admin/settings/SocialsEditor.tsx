"use client";

import { AtSign, Briefcase, Camera, Clapperboard, Globe, Music2, Plus, Trash2, Users } from "lucide-react";
import type { ReactNode } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SortableList } from "@/components/ui/SortableList";
import { SOCIAL_PLATFORMS } from "@/lib/site-links";
import type { SiteSettingsInput } from "@/lib/validators/site";

// lucide-react has no brand logos, so each platform gets the closest general-purpose icon.
const ICONS: Record<string, ReactNode> = {
  instagram: <Camera className="size-4" />,
  tiktok: <Music2 className="size-4" />,
  youtube: <Clapperboard className="size-4" />,
  facebook: <Users className="size-4" />,
  x: <AtSign className="size-4" />,
  linkedin: <Briefcase className="size-4" />,
};

const PLACEHOLDERS: Record<string, string> = {
  instagram: "instagram.com/yourname",
  tiktok: "tiktok.com/@yourname",
  youtube: "youtube.com/@yourname",
  facebook: "facebook.com/yourname",
  x: "x.com/yourname",
  linkedin: "linkedin.com/in/yourname",
};

/** Add, remove and reorder social links. Each platform can be used once. */
export function SocialsEditor() {
  const { control, watch, setValue, register, formState } = useFormContext<SiteSettingsInput>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "socials" });
  const rows = watch("socials");
  const used = new Set(rows.map((r) => r.platform));
  const nextPlatform = SOCIAL_PLATFORMS.find((p) => !used.has(p.value));
  const errors = formState.errors.socials;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[0.8rem] leading-snug text-muted">Paste the full address of each profile. Drag the handle to change the order the icons appear in.</p>
      {fields.length === 0 ? (
        <p className="rounded-theme border border-dashed border-border-strong/40 bg-surface px-4 py-6 text-center text-sm text-muted">
          No social links yet. Add one and its icon shows in the footer of your website.
        </p>
      ) : (
        <SortableList
          items={fields}
          getId={(f) => f.id}
          label="Your social links"
          onReorder={(ids) => {
            // SortableList reports the new order; find the one row that moved and apply the same move to the form.
            const old = fields.map((f) => f.id);
            const first = old.findIndex((id, i) => id !== ids[i]);
            for (const candidate of [old[first], ids[first]]) {
              if (!candidate) continue;
              const from = old.indexOf(candidate);
              const to = ids.indexOf(candidate);
              if (arrayMove(old, from, to).join() === ids.join()) {
                move(from, to);
                return;
              }
            }
          }}
          renderItem={(f, { handle }) => {
            const i = fields.findIndex((x) => x.id === f.id);
            const rowErr = Array.isArray(errors) ? errors[i] : undefined;
            const current = rows[i]?.platform ?? "";
            return (
              <div className="flex flex-col gap-2 rounded-theme border border-border bg-surface p-3 sm:flex-row sm:flex-wrap sm:items-start">
                <div className="flex items-center gap-2 sm:w-[15rem] sm:shrink-0">
                  {handle}
                  <div className="min-w-0 flex-1">
                    <Select
                      aria-label="Platform"
                      value={current}
                      invalid={!!rowErr?.platform}
                      onChange={(v) => setValue(`socials.${i}.platform`, v, { shouldDirty: true, shouldValidate: true })}
                      options={SOCIAL_PLATFORMS.map((p) => ({
                        value: p.value,
                        label: p.label,
                        icon: ICONS[p.value] ?? <Globe className="size-4" />,
                        disabled: p.value !== current && used.has(p.value),
                      }))}
                    />
                  </div>
                </div>
                <div className="flex min-w-0 flex-1 items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <Input
                      aria-label="Web address of the profile"
                      placeholder={PLACEHOLDERS[current] ?? "Paste the web address of your profile"}
                      aria-invalid={!!rowErr?.url || undefined}
                      {...register(`socials.${i}.url`)}
                    />
                  </div>
                  <Button variant="ghost" size="sm" aria-label="Remove this link" onClick={() => remove(i)} className="shrink-0">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
                {(rowErr?.platform?.message || rowErr?.url?.message) && (
                  <p role="alert" className="text-[0.8rem] font-medium text-red-700 sm:basis-full sm:pl-[15.5rem]">
                    {rowErr?.platform?.message ?? rowErr?.url?.message}
                  </p>
                )}
              </div>
            );
          }}
        />
      )}
      <div>
        <Button variant="secondary" disabled={!nextPlatform} onClick={() => nextPlatform && append({ platform: nextPlatform.value, url: "" })}>
          <Plus className="size-4" /> Add a social link
        </Button>
        {!nextPlatform && <p className="mt-1.5 text-[0.8rem] text-muted">You have added every platform we offer.</p>}
      </div>
    </div>
  );
}
