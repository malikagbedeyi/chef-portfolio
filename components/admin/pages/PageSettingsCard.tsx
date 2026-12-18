"use client";

import { useEffect, useState } from "react";
import { Controller, FormProvider, useFormContext, useWatch, type FieldValues, type UseFormReturn } from "react-hook-form";
import { ChevronDown, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TextareaField, TextField } from "@/components/ui/form";
import { MediaFormField } from "@/components/ui/MediaField";
import { Switch } from "@/components/ui/Switch";
import type { PageRow } from "@/components/admin/pages/types";
import { useActionForm } from "@/lib/use-action-form";
import { pageSettingsSchema } from "@/lib/validators/section";
import { savePageSettings } from "@/server/actions/pages";
import { cn } from "@/lib/cn";

/** "42 / 60" that turns green when the length is good and amber when it is too short or too long. */
function Counter({ name, min, max }: { name: string; min: number; max: number }) {
  const value = String(useWatch({ name }) ?? "");
  const n = value.trim().length;
  const tone = n === 0 ? "text-muted" : n < min || n > max ? "text-amber-700" : "text-emerald-700";
  const note = n === 0 ? "Not set" : n < min ? "A little short" : n > max ? "Too long, Google may cut it" : "Good length";
  return (
    <span className={cn("font-semibold tabular-nums", tone)} aria-live="polite">
      {n} / {max} · {note}
    </span>
  );
}

/** A small mock-up of how the page might look in Google. */
function GooglePreview({ siteHost, path, fallbackTitle }: { siteHost: string; path: string; fallbackTitle: string }) {
  const seoTitle = String(useWatch({ name: "seoTitle" }) ?? "").trim();
  const title = String(useWatch({ name: "title" }) ?? "").trim();
  const description = String(useWatch({ name: "seoDescription" }) ?? "").trim();
  const shownTitle = (seoTitle || title || fallbackTitle).slice(0, 60);
  const cut = (seoTitle || title).length > 60;
  const shownDesc = description.length > 160 ? `${description.slice(0, 157)}…` : description;
  return (
    <div className="rounded-theme border border-border bg-background p-4">
      <p className="mb-2 text-[0.72rem] font-bold uppercase tracking-[0.12em] text-muted">How it looks on Google</p>
      <div className="rounded-theme-sm bg-white p-3.5 shadow-sm">
        <p className="truncate text-[0.78rem] text-[#4d5156]">
          {siteHost}
          {path !== "/" && <span className="text-[#70757a]"> › {path.slice(1)}</span>}
        </p>
        <p className="mt-0.5 text-[1.12rem] leading-snug text-[#1a0dab]">
          {shownTitle}
          {cut ? "…" : ""}
        </p>
        <p className="mt-0.5 text-[0.86rem] leading-snug text-[#4d5156]">{shownDesc || "No description yet. Google will pick a few words from your page instead."}</p>
      </div>
    </div>
  );
}

function PublishedRow({ isHome, savedPublished }: { isHome: boolean; savedPublished: boolean }) {
  const { control } = useFormContext();
  const published = useWatch({ control, name: "isPublished" }) as boolean;
  return (
    <div className="flex flex-col gap-2">
      <Controller
        control={control}
        name="isPublished"
        render={({ field }) => (
          <div className="flex items-start justify-between gap-4 rounded-theme border border-border bg-surface px-4 py-3">
            <label htmlFor="page-published" className="cursor-pointer">
              <span className="block text-[0.92rem] font-semibold">Show this page on your website</span>
              <span className="mt-0.5 block text-[0.8rem] leading-snug text-muted">
                {isHome ? "The Home page is the front door of your website, so it always stays on." : "Switch off to hide the whole page. You can switch it back on any time."}
              </span>
            </label>
            <Switch id="page-published" checked={!!field.value} onChange={field.onChange} disabled={isHome} label="Show this page on your website" />
          </div>
        )}
      />
      {!published && !isHome && (
        <p role="status" className="flex items-start gap-2.5 rounded-theme border border-amber-300 bg-amber-50 px-4 py-3 text-[0.86rem] leading-snug text-amber-900">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            {savedPublished
              ? "When you save, this page disappears from your website and from the menu. Anyone with a link to it will see a “page not found” message."
              : "This page is hidden right now. It is not on your website or in the menu. Switch it on and save to bring it back."}
          </span>
        </p>
      )}
    </div>
  );
}

/** Page title, how the page appears in search results and when shared, and the published switch. */
export function PageSettingsCard({ page, path, siteHost, onSaved }: { page: PageRow; path: string; siteHost: string; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const isHome = page.slug === "HOME";
  const { form, submit, saving, dirty } = useActionForm({
    schema: pageSettingsSchema,
    defaultValues: {
      slug: page.slug,
      title: page.title,
      seoTitle: page.seoTitle ?? "",
      seoDescription: page.seoDescription ?? "",
      ogImageId: page.ogImage?.id ?? null,
      isPublished: page.isPublished,
    },
    action: savePageSettings,
    onSuccess: onSaved,
  });

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  return (
    <section className="rounded-theme-lg border border-border bg-surface">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="page-settings-body"
        className="flex w-full items-center gap-3 rounded-theme-lg px-4 py-4 text-left sm:px-5"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-heading text-[1.2rem] leading-tight">Page settings</span>
          <span className="mt-0.5 block truncate text-[0.84rem] text-muted">Page title, how it appears on Google and when shared, and whether it is shown.</span>
        </span>
        {dirty && <Badge tone="amber">Not saved</Badge>}
        <Badge tone={page.isPublished ? "green" : "amber"}>{page.isPublished ? "Published" : "Hidden"}</Badge>
        <ChevronDown className={cn("size-5 shrink-0 text-muted transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {/* Kept mounted so unsaved edits survive opening and closing. */}
      <div id="page-settings-body" hidden={!open}>
        <FormProvider {...(form as unknown as UseFormReturn<FieldValues>)}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-5 border-t border-border px-4 py-5 sm:px-5">
            <TextField name="title" label="Page title" help="Used in your website's menu and on the browser tab." required maxLength={80} />

            <TextField
              name="seoTitle"
              label="Title on Google"
              help="What people read first in search results. Leave empty to use the page title."
              maxLength={120}
              hint={<Counter name="seoTitle" min={20} max={60} />}
            />
            <TextareaField
              name="seoDescription"
              label="Description on Google"
              help="One or two sentences that tell people what they will find here."
              rows={3}
              maxLength={320}
              hint={<Counter name="seoDescription" min={70} max={160} />}
            />
            <GooglePreview siteHost={siteHost} path={path} fallbackTitle={page.title} />

            <MediaFormField
              name="ogImageId"
              initial={page.ogImage}
              accept={["IMAGE"]}
              label="Picture when the page is shared"
              help="Shown when someone shares this page on WhatsApp, Facebook or similar. A wide photo works best (about 1200 × 630)."
            />

            <PublishedRow isHome={isHome} savedPublished={page.isPublished} />

            <div className="flex justify-end">
              <Button type="submit" loading={saving} disabled={!dirty && !saving}>Save page settings</Button>
            </div>
          </form>
        </FormProvider>
      </div>
    </section>
  );
}
