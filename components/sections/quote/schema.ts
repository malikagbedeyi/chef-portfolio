import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({});

export const meta: SectionMeta = {
  label: "Big quote",
  description: "One large sentence that says what you stand for.",
  icon: "TextQuote",
  fields: ["heading", "subheading", "background", "anchorId"],
  labels: { heading: "The quote", subheading: "Who said it" },
  backgrounds: ["DEFAULT", "SURFACE", "PRIMARY"],
};
