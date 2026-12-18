/** Shared (non-React) types describing a section type. Each section folder exports one `meta` + `dataSchema`. */
import type { ZodType } from "zod";

export type SharedField =
  | "eyebrow"
  | "heading"
  | "subheading"
  | "body"
  | "media"
  | "media2"
  | "cta"
  | "cta2"
  | "background"
  | "layout"
  | "anchorId";

export type SectionBackgroundKey = "DEFAULT" | "SURFACE" | "PRIMARY" | "MEDIA";

export type SectionMeta = {
  /** Plain-language name shown in the "Add a section" picker */
  label: string;
  /** One-line description for non-technical owners */
  description: string;
  /** lucide-react icon name */
  icon: string;
  /** Which shared fields this section uses (the dashboard form shows only these) */
  fields: SharedField[];
  /** Plain-language label overrides, e.g. { heading: "The quote" } */
  labels?: Partial<Record<SharedField, string>>;
  /** Helper text overrides */
  help?: Partial<Record<SharedField, string>>;
  /** Which kind of media the "media" field accepts */
  mediaKinds?: ("IMAGE" | "VIDEO")[];
  backgrounds?: SectionBackgroundKey[];
  layouts?: { value: string; label: string }[];
  /** Which website content this section shows automatically (shown as a hint with a link in the dashboard) */
  pulls?: { text: string; href: string };
};

export type SectionDefinition<T = Record<string, unknown>> = {
  meta: SectionMeta;
  dataSchema: ZodType<T>;
};
