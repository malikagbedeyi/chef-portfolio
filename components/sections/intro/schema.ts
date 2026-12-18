import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({});

export const meta: SectionMeta = {
  label: "Welcome text with portrait",
  description: "A short welcome message next to a portrait photo. Great for introducing yourself.",
  icon: "UserRound",
  fields: ["eyebrow", "heading", "body", "media", "cta", "layout", "background", "anchorId"],
  labels: { media: "Portrait photo" },
  mediaKinds: ["IMAGE"],
  backgrounds: ["DEFAULT", "SURFACE"],
  layouts: [
    { value: "image-left", label: "Photo on the left" },
    { value: "image-right", label: "Photo on the right" },
  ],
};
