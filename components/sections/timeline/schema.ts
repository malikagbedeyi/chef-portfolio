import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({});

export const meta: SectionMeta = {
  label: "Career journey",
  description: "A vertical timeline of your training, kitchens and milestones.",
  icon: "Milestone",
  fields: ["eyebrow", "heading", "subheading", "background", "anchorId"],
  backgrounds: ["DEFAULT", "SURFACE"],
  pulls: { text: "The steps shown here come from Journey.", href: "/admin/journey" },
};
