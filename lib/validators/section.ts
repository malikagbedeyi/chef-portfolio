import { z } from "zod";
import { sectionTypeEnum, validateSectionData } from "@/lib/sections";
import { PAGE_LINKS } from "@/lib/site-links";

/** The website's seven fixed pages, as stored in the database. */
export const PAGE_KEYS = PAGE_LINKS.map((p) => p.slug) as [string, ...string[]];
export const pageKeyEnum = z.enum(PAGE_KEYS);

const HREF = /^(\/[^\s]*|#[^\s]+|https?:\/\/[^\s]+|mailto:[^\s]+|tel:[^\s]+)$/i;
const HREF_MESSAGE = "Choose a page, or use a link that starts with https://, mailto: or tel:.";

const text = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters.`).default("");

const href = z
  .string()
  .trim()
  .max(500, "That link is too long.")
  .default("")
  .refine((v) => v === "" || HREF.test(v), HREF_MESSAGE);

const mediaId = z.string().min(1).nullable().default(null);

/** Plain-words background names (the dashboard shows these, never the stored keys). */
export const BACKGROUND_LABELS = { DEFAULT: "Normal", SURFACE: "Soft", PRIMARY: "Brand colour", MEDIA: "Photo" } as const;
export const backgroundEnum = z.enum(["DEFAULT", "SURFACE", "PRIMARY", "MEDIA"]);

/** The shared edit form for one section. `data` holds the type-specific extras and is checked against the type's own schema. */
export const sectionSchema = z
  .object({
    id: z.string().min(1),
    type: sectionTypeEnum,
    adminLabel: text(80),
    eyebrow: text(80),
    heading: text(300),
    subheading: text(500),
    body: text(12000),
    mediaId,
    media2Id: mediaId,
    ctaLabel: text(60),
    ctaHref: href,
    cta2Label: text(60),
    cta2Href: href,
    background: backgroundEnum.default("DEFAULT"),
    layout: text(40),
    anchorId: z
      .string()
      .trim()
      .toLowerCase()
      .max(40, "Please keep this under 40 characters.")
      .default("")
      .refine((v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), "Use only letters, numbers and single dashes, like our-story."),
    data: z.record(z.string(), z.unknown()).default({}),
  })
  .superRefine((v, ctx) => {
    const res = validateSectionData(v.type, v.data);
    if (!res.success) {
      for (const issue of res.error.issues) {
        ctx.addIssue({ code: "custom", path: ["data", ...issue.path], message: "Please check this setting." });
      }
    }
    if (v.ctaHref && !v.ctaLabel) ctx.addIssue({ code: "custom", path: ["ctaLabel"], message: "Add the words for the button, or remove its link." });
    if (v.ctaLabel && !v.ctaHref) ctx.addIssue({ code: "custom", path: ["ctaHref"], message: "Choose where the button should go." });
    if (v.cta2Href && !v.cta2Label) ctx.addIssue({ code: "custom", path: ["cta2Label"], message: "Add the words for the button, or remove its link." });
    if (v.cta2Label && !v.cta2Href) ctx.addIssue({ code: "custom", path: ["cta2Href"], message: "Choose where the button should go." });
  });
export type SectionInput = z.input<typeof sectionSchema>;

export const createSectionSchema = z.object({ pageSlug: pageKeyEnum, type: sectionTypeEnum });
export const sectionIdSchema = z.object({ id: z.string().min(1) });
export const sectionVisibleSchema = z.object({ id: z.string().min(1), value: z.boolean() });
export const reorderSectionsSchema = z.object({ pageSlug: pageKeyEnum, ids: z.array(z.string().min(1)).min(1).max(200) });

export const pageSettingsSchema = z.object({
  slug: pageKeyEnum,
  title: z.string().trim().min(1, "Please give the page a title.").max(80, "Please keep the title under 80 characters."),
  seoTitle: text(120),
  seoDescription: text(320),
  ogImageId: mediaId,
  isPublished: z.boolean().default(true),
});
export type PageSettingsInput = z.input<typeof pageSettingsSchema>;
