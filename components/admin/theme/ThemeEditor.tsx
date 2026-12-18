"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ColorField } from "@/components/ui/ColorField";
import { Segmented } from "@/components/ui/Segmented";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { DishCard } from "@/components/site/DishCard";
import { TestimonialCard } from "@/components/site/TestimonialCarousel";
import { notify } from "@/lib/use-action-form";
import { saveTheme } from "@/server/actions/theme";
import { BODY_FONTS, HEADING_FONTS, fontStack } from "@/lib/font-options";
import { THEME_COLOR_FIELDS, contrastRatio, themeVars, type ThemeValues } from "@/lib/theme";
import { THEME_PRESETS, findPreset, type ThemePreset } from "@/lib/theme-presets";
import type { DishView, TestimonialView } from "@/lib/data";
import { cn } from "@/lib/cn";

type ColorKey = "background" | "surface" | "text" | "mutedText" | "primary" | "onPrimary" | "accent" | "border";
const CUSTOM = "Custom";

type Props = { initial: ThemeValues; siteName: string; dish: DishView | null; review: TestimonialView | null };

function sameLook(a: ThemeValues, b: ThemeValues) {
  return (Object.keys(a) as (keyof ThemeValues)[]).every((k) => a[k] === b[k]);
}

/** Pairs of colours that have to be readable together, with plain-language warnings. */
function contrastWarnings(t: ThemeValues): string[] {
  const out: string[] = [];
  const check = (fg: string, bg: string, min: number, msg: string) => {
    if (contrastRatio(fg, bg) < min) out.push(msg);
  };
  check(t.text, t.background, 4.5, "Your main text is hard to read on the page background. Try a darker text or a lighter background.");
  check(t.text, t.surface, 4.5, "Your main text is hard to read on cards and panels.");
  check(t.mutedText, t.background, 4.5, "Your soft text (captions and small notes) is faint on the page background.");
  check(t.onPrimary, t.primary, 4.5, "Text on your main brand colour (buttons and dark bands) is hard to read.");
  check(t.accent, t.background, 3, "Your highlight colour is quite faint on the page background, so small labels may be hard to see.");
  return out;
}

export function ThemeEditor({ initial, siteName, dish, review }: Props) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [t, setT] = useState(initial);
  const [saving, setSaving] = useState(false);
  const dirty = !sameLook(t, saved);
  const preset = findPreset(t.presetName);
  const warnings = useMemo(() => contrastWarnings(t), [t]);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const applyPreset = (p: ThemePreset) => setT((cur) => ({ ...cur, ...p }));
  const setColor = (k: ColorKey, v: string) => setT((cur) => ({ ...cur, [k]: v, presetName: preset && cur[k] === v ? cur.presetName : CUSTOM }));
  const setFont = (k: "headingFont" | "bodyFont", v: string) => setT((cur) => ({ ...cur, [k]: v, presetName: CUSTOM }));

  async function save() {
    setSaving(true);
    try {
      const res = notify(await saveTheme(t as Parameters<typeof saveTheme>[0]));
      if (res.ok) {
        setSaved(t);
        router.refresh();
      }
    } catch {
      notify({ ok: false, message: "Something went wrong and your change was not saved. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
      <div className="min-w-0 space-y-8 pb-6">
        {/* Presets */}
        <Card title="Ready-made looks" help="Start from one of these, then adjust anything you like.">
          <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {THEME_PRESETS.map((p) => {
              const active = t.presetName === p.presetName;
              return (
                <li key={p.presetName}>
                  <button
                    type="button"
                    onClick={() => applyPreset(p)}
                    aria-pressed={active}
                    className={cn(
                      "group w-full rounded-theme border p-3 text-left transition hover:border-primary/60",
                      active ? "border-primary bg-primary-soft ring-2 ring-primary/30" : "border-border bg-surface",
                    )}
                  >
                    <PresetSwatch p={p} />
                    <span className="mt-2.5 flex items-center justify-between gap-2 text-[0.92rem] font-semibold">
                      {p.presetName}
                      {active && <Check className="size-4 text-primary" aria-label="In use" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Colours */}
        <Card
          title="Colours"
          help="Click a square to pick a colour, or type a colour code."
          action={
            preset && t.presetName !== CUSTOM ? null : (
              <ResetButton onReset={() => saved.presetName !== CUSTOM && findPreset(saved.presetName) ? applyPreset(findPreset(saved.presetName)!) : applyPreset(THEME_PRESETS[0])} />
            )
          }
        >
          <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {THEME_COLOR_FIELDS.map((f) => (
              <div key={f.key}>
                <label htmlFor={`c-${f.key}`} className="text-[0.9rem] font-semibold">
                  {f.label}
                </label>
                <p className="mb-2 text-[0.82rem] text-muted">{f.help}</p>
                <ColorField id={`c-${f.key}`} label={f.label} value={t[f.key] as string} onChange={(v) => setColor(f.key as ColorKey, v)} />
              </div>
            ))}
          </div>
          {warnings.length > 0 && (
            <div role="alert" className="mt-6 rounded-theme border border-amber-300 bg-amber-50 p-4 text-[0.88rem] text-amber-900">
              <p className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="size-4" aria-hidden /> Some of these colours may be hard to read
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
              <p className="mt-2 text-amber-800">You can still save, but visitors with weaker eyesight may struggle.</p>
            </div>
          )}
        </Card>

        {/* Fonts */}
        <Card title="Lettering" help="Each name is shown in its own style so you can see what you're choosing.">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="f-heading" className="mb-1.5 block text-[0.9rem] font-semibold">Headings</label>
              <Select
                id="f-heading"
                value={t.headingFont}
                onChange={(v) => setFont("headingFont", v)}
                options={HEADING_FONTS.map((f) => ({ value: f.key, label: f.label, style: { fontFamily: fontStack(f.key, "heading"), fontSize: "1.1rem" } }))}
              />
              <p className="mt-2 text-[1.5rem] leading-tight" style={{ fontFamily: fontStack(t.headingFont, "heading") }}>
                A table for twelve
              </p>
            </div>
            <div>
              <label htmlFor="f-body" className="mb-1.5 block text-[0.9rem] font-semibold">Everything else</label>
              <Select
                id="f-body"
                value={t.bodyFont}
                onChange={(v) => setFont("bodyFont", v)}
                options={BODY_FONTS.map((f) => ({ value: f.key, label: f.label, style: { fontFamily: fontStack(f.key, "body") } }))}
              />
              <p className="mt-2 text-[0.98rem]" style={{ fontFamily: fontStack(t.bodyFont, "body") }}>
                Seasonal menus, cooked in your home and served with care.
              </p>
            </div>
          </div>
        </Card>

        {/* Shape & motion */}
        <Card title="Shape and movement">
          <div className="space-y-6">
            <Row label="Corners" help="How round the corners of photos, cards and buttons are.">
              <Segmented
                label="Corners"
                value={t.radius as "none" | "soft" | "round"}
                onChange={(v) => setT((c) => ({ ...c, radius: v }))}
                options={[
                  { value: "none", label: "Sharp" },
                  { value: "soft", label: "Soft" },
                  { value: "round", label: "Round" },
                ]}
              />
            </Row>
            <Row label="Buttons" help="The look of the main buttons, like “Book the Chef”.">
              <Segmented
                label="Buttons"
                value={t.buttonStyle as "solid" | "outline" | "pill"}
                onChange={(v) => setT((c) => ({ ...c, buttonStyle: v }))}
                options={[
                  { value: "solid", label: "Filled" },
                  { value: "outline", label: "Outlined" },
                  { value: "pill", label: "Pill-shaped" },
                ]}
              />
            </Row>
            <Row label="Gentle animations" help="Photos and text slide and fade in as visitors scroll. Turn off for a calmer, simpler site. Visitors who prefer less movement never see animations either way.">
              <Switch checked={t.animations} onChange={(v) => setT((c) => ({ ...c, animations: v }))} label="Gentle animations" />
            </Row>
          </div>
        </Card>
      </div>

      {/* Live preview */}
      <aside className="min-w-0 xl:sticky xl:top-6 xl:self-start" aria-label="Preview">
        <h2 className="mb-2 font-heading text-xl">Preview</h2>
        <p className="mb-3 text-[0.85rem] text-muted">This is how your website will look.</p>
        <Preview t={t} siteName={siteName} dish={dish} review={review} />
      </aside>

      <div className="sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8 xl:col-span-2">
        <p role="status" className="text-[0.88rem] text-muted">
          {dirty ? <span className="font-semibold text-amber-700">You have unsaved changes</span> : "All your changes are saved."}
        </p>
        <div className="flex items-center gap-2">
          {dirty && (
            <Button variant="ghost" onClick={() => setT(saved)} disabled={saving}>
              Undo changes
            </Button>
          )}
          <Button onClick={save} loading={saving} disabled={!dirty}>
            Save changes
          </Button>
        </div>
      </div>
    </div>
  );
}

function ResetButton({ onReset }: { onReset: () => void }) {
  return (
    <Button variant="ghost" size="sm" onClick={onReset}>
      <RotateCcw className="size-4" aria-hidden /> Go back to a ready-made look
    </Button>
  );
}

function Card({ title, help, action, children }: { title: string; help?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-theme-lg border border-border bg-surface p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-[1.35rem]">{title}</h2>
          {help && <p className="mt-0.5 text-[0.88rem] text-muted">{help}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Row({ label, help, children }: { label: string; help: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
      <div className="max-w-md">
        <p className="text-[0.92rem] font-semibold">{label}</p>
        <p className="text-[0.84rem] text-muted">{help}</p>
      </div>
      {children}
    </div>
  );
}

function PresetSwatch({ p }: { p: ThemePreset }) {
  return (
    <span className="flex h-16 overflow-hidden rounded-theme-sm border border-black/10" aria-hidden>
      <span className="flex flex-1 flex-col justify-end p-2" style={{ background: p.background, color: p.text }}>
        <span className="text-[1.15rem] leading-none" style={{ fontFamily: fontStack(p.headingFont, "heading") }}>
          Aa
        </span>
      </span>
      <span className="w-1/4" style={{ background: p.primary }} />
      <span className="w-1/6" style={{ background: p.accent }} />
      <span className="w-1/6" style={{ background: p.surface }} />
    </span>
  );
}

/** A small, real slice of the website drawn with the site's own components and the unsaved colours/fonts. */
function Preview({ t, siteName, dish, review }: { t: ThemeValues; siteName: string; dish: DishView | null; review: TestimonialView | null }) {
  const style = {
    ...themeVars(t),
    // Shades that the site derives from the colours above; restated here so they follow the unsaved values.
    "--color-primary-hover": "color-mix(in oklab, var(--color-primary) 86%, black)",
    "--color-primary-soft": "color-mix(in oklab, var(--color-primary) 9%, var(--color-background))",
    "--color-accent-soft": "color-mix(in oklab, var(--color-accent) 14%, var(--color-background))",
    "--color-surface-2": "color-mix(in oklab, var(--color-surface) 55%, var(--color-background))",
    "--color-text-soft": "color-mix(in oklab, var(--color-text) 82%, var(--color-background))",
    "--color-border-strong": "color-mix(in oklab, var(--color-border) 70%, var(--color-text))",
    background: "var(--color-background)",
    color: "var(--color-text)",
    fontFamily: "var(--font-body)",
    lineHeight: 1.6,
  } as CSSProperties;

  return (
    <div style={style} className="overflow-hidden rounded-theme-lg border border-border shadow-sm" data-preview>
      <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5" style={{ borderColor: "var(--color-border)" }}>
        <span className="whitespace-nowrap text-[0.92rem] font-semibold uppercase tracking-[0.16em]" style={{ fontFamily: "var(--font-heading)" }}>
          {siteName}
        </span>
        <span className="hidden gap-4 text-[0.8rem] font-semibold 2xl:flex" aria-hidden>
          <span>About</span>
          <span>Menus</span>
          <span>Gallery</span>
        </span>
        <span className="btn btn-primary btn-sm" aria-hidden>
          Book now
        </span>
      </div>

      <div className="px-5 py-9 sm:px-7" style={{ background: "var(--color-primary)", color: "var(--color-on-primary)" }}>
        <p className="eyebrow" style={{ color: "var(--color-accent)" }}>
          Private dining
        </p>
        <p className="mt-2 text-[2.1rem] leading-[1.05]" style={{ fontFamily: "var(--font-heading)" }}>
          An evening to remember, at your table
        </p>
        <p className="mt-3 max-w-sm text-[0.92rem] opacity-90">Seasonal menus cooked in your home and served with care.</p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <span className="btn btn-light btn-sm" aria-hidden>
            Plan a dinner
          </span>
          <span className="btn btn-outline-light btn-sm" aria-hidden>
            See menus
          </span>
        </div>
      </div>

      <div className="space-y-6 px-5 py-8 sm:px-7">
        <div>
          <p className="eyebrow">Signature plates</p>
          <p className="mt-1.5 text-[1.6rem] leading-tight" style={{ fontFamily: "var(--font-heading)" }}>
            A taste of the menu
          </p>
          <div className="rule-accent mt-3" />
          <p className="mt-3 text-[0.9rem]" style={{ color: "var(--color-muted)" }}>
            A few of the dishes guests ask for again and again.
          </p>
        </div>
        {dish && <DishCard dish={dish} href={null} sizes="(max-width: 640px) 80vw, 320px" className="max-w-[17rem]" />}
        {review && <TestimonialCard t={review} />}
        <div className="flex flex-wrap gap-2.5">
          <span className="btn btn-primary" aria-hidden>
            Enquire now
          </span>
          <span className="btn btn-secondary" aria-hidden>
            Read more
          </span>
        </div>
      </div>
    </div>
  );
}
