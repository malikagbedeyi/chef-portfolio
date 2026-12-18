import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({
  mode: z.enum(["featured", "all"]).default("featured"),
  limit: z.number().int().min(1).max(48).default(8),
  showFilters: z.boolean().default(false),
});

export const meta: SectionMeta = {
  label: "Photo gallery",
  description: "A grid of your photos and videos that opens full screen when tapped.",
  icon: "Images",
  fields: ["eyebrow", "heading", "subheading", "cta", "background", "anchorId"],
  backgrounds: ["DEFAULT", "SURFACE"],
  pulls: { text: "The photos shown here come from Gallery.", href: "/admin/gallery" },
};
