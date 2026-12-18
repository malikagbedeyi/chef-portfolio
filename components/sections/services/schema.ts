import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({
  mode: z.enum(["featured", "all-detailed"]).default("featured"),
});

export const meta: SectionMeta = {
  label: "Experiences",
  description: "Shows the ways people can book you: private dining, events, classes and more.",
  icon: "ConciergeBell",
  fields: ["eyebrow", "heading", "subheading", "cta", "background", "anchorId"],
  backgrounds: ["DEFAULT", "SURFACE"],
  pulls: { text: "The experiences shown here come from Experiences.", href: "/admin/experiences" },
};
