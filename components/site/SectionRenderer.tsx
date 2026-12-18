import type { ComponentType } from "react";
import type { PageSection } from "@/lib/data";
import type { SectionProps } from "@/components/sections/shared";
import { HeroView } from "@/components/sections/hero/View";
import { IntroView } from "@/components/sections/intro/View";
import { SplitFeatureView } from "@/components/sections/split-feature/View";
import { SignatureDishesView } from "@/components/sections/signature-dishes/View";
import { ServicesView } from "@/components/sections/services/View";
import { StatsView } from "@/components/sections/stats/View";
import { GalleryPreviewView } from "@/components/sections/gallery-preview/View";
import { TestimonialsView } from "@/components/sections/testimonials/View";
import { PressStripView } from "@/components/sections/press-strip/View";
import { TimelineView } from "@/components/sections/timeline/View";
import { QuoteView } from "@/components/sections/quote/View";
import { VideoFeatureView } from "@/components/sections/video-feature/View";
import { FaqView } from "@/components/sections/faq/View";
import { CtaBannerView } from "@/components/sections/cta-banner/View";
import { ContactDetailsView } from "@/components/sections/contact-details/View";
import { RichTextView } from "@/components/sections/rich-text/View";

type View = ComponentType<SectionProps> | ((p: SectionProps) => Promise<React.ReactNode>);

/** One map from a section's type to the component that draws it. */
const VIEWS: Record<string, View> = {
  HERO: HeroView,
  INTRO: IntroView,
  SPLIT_FEATURE: SplitFeatureView,
  SIGNATURE_DISHES: SignatureDishesView,
  SERVICES: ServicesView,
  STATS: StatsView,
  GALLERY_PREVIEW: GalleryPreviewView,
  TESTIMONIALS: TestimonialsView,
  PRESS_STRIP: PressStripView,
  TIMELINE: TimelineView,
  QUOTE: QuoteView,
  VIDEO_FEATURE: VideoFeatureView,
  FAQ: FaqView,
  CTA_BANNER: CtaBannerView,
  CONTACT_DETAILS: ContactDetailsView,
  RICH_TEXT: RichTextView,
};

/** Draws a page's visible sections in order. The page gets exactly one <h1>: the banner's, or the first section's. */
export function SectionRenderer({ sections }: { sections: PageSection[] }) {
  const h1Id = (sections.find((s) => s.type === "HERO" && s.heading) ?? sections.find((s) => s.heading))?.id;
  return (
    <>
      {sections.map((section) => {
        const View = VIEWS[section.type] as ComponentType<SectionProps> | undefined;
        if (!View) return null;
        return <View key={section.id} section={section} headingLevel={section.id === h1Id ? 1 : 2} />;
      })}
    </>
  );
}
