import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({
  style: z.enum(["carousel", "grid"]).default("carousel"),
});

export const meta: SectionMeta = {
  label: "Guest reviews",
  description: "Kind words from happy guests, as a calm slideshow or a grid.",
  icon: "Quote",
  fields: ["eyebrow", "heading", "background", "anchorId"],
  backgrounds: ["DEFAULT", "SURFACE", "PRIMARY"],
  pulls: { text: "The reviews shown here come from Reviews.", href: "/admin/reviews" },
};
