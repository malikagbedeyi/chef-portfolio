import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({});

export const meta: SectionMeta = {
  label: "Booking banner",
  description: "A bold band that invites visitors to get in touch.",
  icon: "Megaphone",
  fields: ["heading", "subheading", "media", "cta", "cta2", "background", "anchorId"],
  labels: { media: "Background photo (optional)" },
  mediaKinds: ["IMAGE"],
  backgrounds: ["DEFAULT", "SURFACE", "PRIMARY", "MEDIA"],
};
