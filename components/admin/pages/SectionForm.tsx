"use client";

import type { ReactNode } from "react";
import { ExternalLink, Info } from "lucide-react";
import { FormField, LinkFormField, TextareaField, TextField } from "@/components/ui/form";
import { MediaFormField } from "@/components/ui/MediaField";
import { Segmented } from "@/components/ui/Segmented";
import { ItemForm, type PanelContext } from "@/components/admin/CollectionManager";
import { SECTION_FIELDS } from "@/components/admin/pages/section-fields";
import type { SectionRow } from "@/components/admin/pages/types";
import { useActionForm } from "@/lib/use-action-form";
import { sectionMeta, type SectionTypeKey } from "@/lib/sections";
import type { SharedField } from "@/lib/section-meta";
import { BACKGROUND_LABELS, sectionSchema } from "@/lib/validators/section";
import { saveSection } from "@/server/actions/pages";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-theme-lg border border-border bg-surface p-4 sm:p-5">
      <h3 className="text-[0.74rem] font-bold uppercase tracking-[0.14em] text-muted">{title}</h3>
      {children}
    </section>
  );
}

/** The edit form of one section. Shows only the fields this kind of section uses. */
export function SectionForm({ section, ctx, onSaved }: { section: SectionRow; ctx: PanelContext; onSaved: () => void }) {
  const type = section.type as SectionTypeKey;
  const meta = sectionMeta(type);
  const uses = (f: SharedField) => meta.fields.includes(f);
  const label = (f: SharedField, fallback: string) => meta.labels?.[f] ?? fallback;
  const help = (f: SharedField, fallback: string) => meta.help?.[f] ?? fallback;
  const TypeFields = SECTION_FIELDS[type];
  const kinds = meta.mediaKinds ?? ["IMAGE"];
  const mediaNoun = kinds.length === 2 ? "Photo or video" : kinds[0] === "VIDEO" ? "Video" : "Photo";

  const { form, submit, saving } = useActionForm({
    schema: sectionSchema,
    defaultValues: {
      id: section.id,
      type,
      adminLabel: section.adminLabel ?? "",
      eyebrow: section.eyebrow ?? "",
      heading: section.heading ?? "",
      subheading: section.subheading ?? "",
      body: section.body ?? "",
      mediaId: section.media?.id ?? null,
      media2Id: section.media2?.id ?? null,
      ctaLabel: section.ctaLabel ?? "",
      ctaHref: section.ctaHref ?? "",
      cta2Label: section.cta2Label ?? "",
      cta2Href: section.cta2Href ?? "",
      background: section.background,
      layout: section.layout ?? meta.layouts?.[0]?.value ?? "",
      anchorId: section.anchorId ?? "",
      data: section.data,
    },
    action: saveSection,
    onSuccess: onSaved,
  });

  const hasWords = uses("eyebrow") || uses("heading") || uses("subheading") || uses("body");
  const hasPictures = uses("media") || uses("media2");
  const hasButtons = uses("cta") || uses("cta2");
  const hasLook = uses("background") || uses("layout") || !!TypeFields;
  const backgrounds = meta.backgrounds ?? ["DEFAULT"];

  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx} className="gap-4">
      {meta.pulls && (
        <p className="flex items-start gap-2.5 rounded-theme border border-border bg-primary-soft px-4 py-3 text-[0.88rem] leading-snug text-text-soft">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span>
            {meta.pulls.text}{" "}
            <a href={meta.pulls.href} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-2">
              Open it in a new tab <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </span>
        </p>
      )}

      <Group title="Name">
        <TextField name="adminLabel" label="Name in this list" help="Only you see this name. It helps you tell your sections apart." placeholder={meta.label} maxLength={80} />
      </Group>

      {hasWords && (
        <Group title="Words">
          {uses("eyebrow") && (
            <TextField name="eyebrow" label={label("eyebrow", "Small label above the heading")} help={help("eyebrow", "A few words in small letters, for example “Private dining”.")} maxLength={80} />
          )}
          {uses("heading") &&
            (type === "QUOTE" ? (
              <TextareaField name="heading" label={label("heading", "Heading")} help={help("heading", "The main line of this section.")} rows={3} maxLength={300} />
            ) : (
              <TextField name="heading" label={label("heading", "Heading")} help={help("heading", "The main line of this section.")} maxLength={300} />
            ))}
          {uses("subheading") && (
            <TextField name="subheading" label={label("subheading", "Line under the heading")} help={help("subheading", "A short sentence that adds to the heading.")} maxLength={500} />
          )}
          {uses("body") && (
            <TextareaField
              name="body"
              label={label("body", "Text")}
              help={help("body", "Press Enter for a new line. Line breaks are kept on your website.")}
              rows={type === "RICH_TEXT" ? 12 : 6}
              maxLength={12000}
            />
          )}
        </Group>
      )}

      {hasPictures && (
        <Group title={kinds.length === 2 ? "Photo or video" : "Picture"}>
          {uses("media") && (
            <MediaFormField
              name="mediaId"
              initial={section.media}
              accept={kinds}
              label={label("media", mediaNoun)}
              help={help("media", "Choose one from your Media Library or upload a new one.")}
            />
          )}
          {uses("media2") && (
            <MediaFormField name="media2Id" initial={section.media2} accept={kinds} label={label("media2", `Second ${mediaNoun.toLowerCase()}`)} help={help("media2", "An extra picture for this section.")} />
          )}
        </Group>
      )}

      {hasButtons && (
        <Group title="Buttons">
          {uses("cta") && (
            <div className="flex flex-col gap-3">
              <TextField name="ctaLabel" label={`${label("cta", "Button")}: text`} help="The words on the button, for example “Book the chef”. Leave empty for no button." maxLength={60} />
              <LinkFormField name="ctaHref" label={`${label("cta", "Button")}: link`} help="Where the button takes visitors." />
            </div>
          )}
          {uses("cta2") && (
            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <TextField name="cta2Label" label={`${label("cta2", "Second button")}: text`} help="An optional second button." maxLength={60} />
              <LinkFormField name="cta2Href" label={`${label("cta2", "Second button")}: link`} help="Where the second button takes visitors." />
            </div>
          )}
        </Group>
      )}

      {hasLook && (
        <Group title="Look and behaviour">
          {uses("layout") && meta.layouts && (
            <FormField name="layout" label={label("layout", "Layout")} help={help("layout", "Which side the picture is on.")}>
              {({ field }) => <Segmented value={field.value ?? ""} onChange={field.onChange} options={meta.layouts!} label="Layout" />}
            </FormField>
          )}
          {uses("background") && backgrounds.length > 1 && (
            <FormField
              name="background"
              label={label("background", "Background")}
              help={help("background", backgrounds.includes("MEDIA") ? "“Photo” uses the picture you chose above as the background." : "“Soft” gives the section a slightly different shade so it stands out.")}
            >
              {({ field }) => <Segmented value={field.value} onChange={field.onChange} options={backgrounds.map((b) => ({ value: b, label: BACKGROUND_LABELS[b] }))} label="Background" />}
            </FormField>
          )}
          {TypeFields && <TypeFields />}
        </Group>
      )}

      {uses("anchorId") && (
        <Group title="Advanced">
          <TextField
            name="anchorId"
            label={label("anchorId", "Jump link name")}
            help={help("anchorId", "Optional. Gives this section a name so a menu or button can jump straight to it, for example “our-story”. Use only letters, numbers and dashes.")}
            placeholder="our-story"
            maxLength={40}
          />
        </Group>
      )}
    </ItemForm>
  );
}
