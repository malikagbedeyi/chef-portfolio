import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({
  overlayOpacity: z.number().min(0).max(0.8).default(0.45),
  textAlign: z.enum(["left", "center"]).default("left"),
  height: z.enum(["full", "medium", "small"]).default("full"),
  showScrollHint: z.boolean().default(false),
});

export const meta: SectionMeta = {
  label: "Big opening banner",
  description: "A large photo or video with a headline and up to two buttons. Perfect for the top of a page.",
  icon: "Clapperboard",
  fields: ["eyebrow", "heading", "subheading", "media", "cta", "cta2", "anchorId"],
  labels: { media: "Background video or photo", heading: "Big headline", subheading: "Line under the headline" },
  help: { media: "A video plays silently on a loop. A photo is shown with a slow zoom." },
  mediaKinds: ["IMAGE", "VIDEO"],
};
