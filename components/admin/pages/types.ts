import type { MediaView } from "@/lib/media";
import type { SectionTypeKey } from "@/lib/sections";

/** Plain, serialisable rows handed from the server page to the client editor. */
export type SectionRow = {
  id: string;
  type: SectionTypeKey;
  isVisible: boolean;
  adminLabel: string | null;
  anchorId: string | null;
  eyebrow: string | null;
  heading: string | null;
  subheading: string | null;
  body: string | null;
  media: MediaView | null;
  media2: MediaView | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  cta2Label: string | null;
  cta2Href: string | null;
  background: "DEFAULT" | "SURFACE" | "PRIMARY" | "MEDIA";
  layout: string | null;
  /** Already filled in with the defaults of its type */
  data: Record<string, unknown>;
};

export type PageRow = {
  slug: string;
  title: string;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: MediaView | null;
  isPublished: boolean;
};
