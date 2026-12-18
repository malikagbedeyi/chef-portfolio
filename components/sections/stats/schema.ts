import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({
  animateNumbers: z.boolean().default(true),
});

export const meta: SectionMeta = {
  label: "Big numbers",
  description: "Large figures such as years of experience or dinners served.",
  icon: "Hash",
  fields: ["eyebrow", "heading", "background", "anchorId"],
  backgrounds: ["DEFAULT", "SURFACE", "PRIMARY"],
  pulls: { text: "The numbers shown here come from Numbers.", href: "/admin/numbers" },
};
