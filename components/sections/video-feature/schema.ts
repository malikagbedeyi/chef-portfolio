import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({
  autoplay: z.boolean().default(true),
  showControls: z.boolean().default(false),
});

export const meta: SectionMeta = {
  label: "Full-width video",
  description: "A wide, cinematic video with a short headline on top.",
  icon: "Video",
  fields: ["eyebrow", "heading", "subheading", "media", "cta", "anchorId"],
  labels: { media: "Video" },
  mediaKinds: ["VIDEO", "IMAGE"],
};
