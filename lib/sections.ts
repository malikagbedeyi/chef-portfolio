import { z } from "zod";
import type { SectionDefinition, SectionMeta } from "@/lib/section-meta";
import * as hero from "@/components/sections/hero/schema";
import * as intro from "@/components/sections/intro/schema";
import * as splitFeature from "@/components/sections/split-feature/schema";
import * as signatureDishes from "@/components/sections/signature-dishes/schema";
import * as services from "@/components/sections/services/schema";
import * as stats from "@/components/sections/stats/schema";
import * as galleryPreview from "@/components/sections/gallery-preview/schema";
import * as testimonials from "@/components/sections/testimonials/schema";
import * as pressStrip from "@/components/sections/press-strip/schema";
import * as timeline from "@/components/sections/timeline/schema";
import * as quote from "@/components/sections/quote/schema";
import * as videoFeature from "@/components/sections/video-feature/schema";
import * as faq from "@/components/sections/faq/schema";
import * as ctaBanner from "@/components/sections/cta-banner/schema";
import * as contactDetails from "@/components/sections/contact-details/schema";
import * as richText from "@/components/sections/rich-text/schema";

/** Order here = order in the "Add a section" picker. */
export const SECTION_DEFS = {
  HERO: hero,
  INTRO: intro,
  SPLIT_FEATURE: splitFeature,
  SIGNATURE_DISHES: signatureDishes,
  SERVICES: services,
  STATS: stats,
  GALLERY_PREVIEW: galleryPreview,
  TESTIMONIALS: testimonials,
  PRESS_STRIP: pressStrip,
  TIMELINE: timeline,
  QUOTE: quote,
  VIDEO_FEATURE: videoFeature,
  FAQ: faq,
  CTA_BANNER: ctaBanner,
  CONTACT_DETAILS: contactDetails,
  RICH_TEXT: richText,
} satisfies Record<string, SectionDefinition>;

export type SectionTypeKey = keyof typeof SECTION_DEFS;
export const SECTION_TYPE_KEYS = Object.keys(SECTION_DEFS) as SectionTypeKey[];

export const sectionTypeEnum = z.enum(SECTION_TYPE_KEYS as [SectionTypeKey, ...SectionTypeKey[]]);

export function sectionMeta(type: string): SectionMeta {
  return (SECTION_DEFS as Record<string, SectionDefinition>)[type]?.meta ?? SECTION_DEFS.RICH_TEXT.meta;
}

type DataOf<T extends SectionTypeKey> = z.infer<(typeof SECTION_DEFS)[T]["dataSchema"]>;
export type HeroData = DataOf<"HERO">;
export type SignatureDishesData = DataOf<"SIGNATURE_DISHES">;
export type ServicesData = DataOf<"SERVICES">;
export type StatsData = DataOf<"STATS">;
export type GalleryPreviewData = DataOf<"GALLERY_PREVIEW">;
export type TestimonialsData = DataOf<"TESTIMONIALS">;
export type PressStripData = DataOf<"PRESS_STRIP">;
export type VideoFeatureData = DataOf<"VIDEO_FEATURE">;
export type ContactDetailsData = DataOf<"CONTACT_DETAILS">;

/**
 * Validate a section's `data` JSON. Unknown or broken values fall back to the defaults,
 * so a bad row can never break a public page.
 */
export function parseSectionData<T extends SectionTypeKey>(type: T, raw: unknown): DataOf<T> {
  const schema = SECTION_DEFS[type].dataSchema as unknown as z.ZodType<DataOf<T>>;
  const parsed = schema.safeParse(raw && typeof raw === "object" ? raw : {});
  if (parsed.success) return parsed.data;
  return schema.parse({});
}

/** Strict version for dashboard saves: returns field errors instead of falling back. */
export function validateSectionData(type: SectionTypeKey, raw: unknown) {
  return SECTION_DEFS[type].dataSchema.safeParse(raw ?? {});
}
