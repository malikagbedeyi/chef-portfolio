import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({
  mode: z.enum(["featured", "all-by-category"]).default("featured"),
  limit: z.number().int().min(1).max(24).default(6),
  showFilters: z.boolean().default(true),
});

export const meta: SectionMeta = {
  label: "Dishes",
  description: "Shows your dishes. Either a scrolling row of favourites or the full menu grouped by category.",
  icon: "UtensilsCrossed",
  fields: ["eyebrow", "heading", "subheading", "cta", "background", "anchorId"],
  backgrounds: ["DEFAULT", "SURFACE"],
  pulls: { text: "The dishes shown here come from Menus & Dishes.", href: "/admin/dishes" },
};
