import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({
  mode: z.enum(["logos", "all-detailed"]).default("logos"),
});

export const meta: SectionMeta = {
  label: "Press & awards",
  description: "A sliding strip of magazines and awards, or a full list with quotes and links.",
  icon: "Newspaper",
  fields: ["eyebrow", "heading", "background", "anchorId"],
  backgrounds: ["DEFAULT", "SURFACE"],
  pulls: { text: "The press shown here comes from Press & Awards.", href: "/admin/press" },
};
