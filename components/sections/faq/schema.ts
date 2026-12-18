import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({});

export const meta: SectionMeta = {
  label: "Questions & answers",
  description: "Common questions that open and close when tapped.",
  icon: "CircleHelp",
  fields: ["eyebrow", "heading", "subheading", "background", "anchorId"],
  backgrounds: ["DEFAULT", "SURFACE"],
  pulls: { text: "The questions shown here come from FAQs.", href: "/admin/faqs" },
};
