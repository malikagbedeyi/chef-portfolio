import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({});

export const meta: SectionMeta = {
  label: "Text beside a photo or video",
  description: "Your story, philosophy or any message on one side, with a photo or video on the other.",
  icon: "PanelLeft",
  fields: ["eyebrow", "heading", "body", "media", "cta", "cta2", "layout", "background", "anchorId"],
  labels: { media: "Photo or video" },
  mediaKinds: ["IMAGE", "VIDEO"],
  backgrounds: ["DEFAULT", "SURFACE", "PRIMARY"],
  layouts: [
    { value: "image-left", label: "Media on the left" },
    { value: "image-right", label: "Media on the right" },
  ],
};
