import type { ComponentType } from "react";
import type { SectionTypeKey } from "@/lib/sections";
import { ContactDetailsFields } from "@/components/sections/contact-details/Fields";
import { GalleryPreviewFields } from "@/components/sections/gallery-preview/Fields";
import { HeroFields } from "@/components/sections/hero/Fields";
import { PressStripFields } from "@/components/sections/press-strip/Fields";
import { ServicesFields } from "@/components/sections/services/Fields";
import { SignatureDishesFields } from "@/components/sections/signature-dishes/Fields";
import { StatsFields } from "@/components/sections/stats/Fields";
import { TestimonialsFields } from "@/components/sections/testimonials/Fields";
import { VideoFeatureFields } from "@/components/sections/video-feature/Fields";

/** The extra settings each section type has (only the types that have any). */
export const SECTION_FIELDS: Partial<Record<SectionTypeKey, ComponentType>> = {
  HERO: HeroFields,
  SIGNATURE_DISHES: SignatureDishesFields,
  SERVICES: ServicesFields,
  STATS: StatsFields,
  GALLERY_PREVIEW: GalleryPreviewFields,
  TESTIMONIALS: TestimonialsFields,
  PRESS_STRIP: PressStripFields,
  VIDEO_FEATURE: VideoFeatureFields,
  CONTACT_DETAILS: ContactDetailsFields,
};
