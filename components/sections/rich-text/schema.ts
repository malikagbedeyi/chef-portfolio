import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({});

export const meta: SectionMeta = {
  label: "Free text",
  description: "Any writing you like: a few paragraphs, a list, or a short announcement.",
  icon: "Type",
  fields: ["eyebrow", "heading", "body", "background", "anchorId"],
  help: { body: "You can use **bold**, [links](https://example.com), lists with - and headings with ##." },
  backgrounds: ["DEFAULT", "SURFACE"],
};
