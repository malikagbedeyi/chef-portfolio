import { z } from "zod";
import type { SectionMeta } from "@/lib/section-meta";

export const dataSchema = z.object({
  successMessage: z.string().max(400).default("Thank you — your enquiry has been received. I'll be in touch soon."),
  showWhatsApp: z.boolean().default(true),
  showMap: z.boolean().default(false),
});

export const meta: SectionMeta = {
  label: "Contact details & booking form",
  description: "Your contact details next to the booking form visitors fill in.",
  icon: "Mail",
  fields: ["eyebrow", "heading", "subheading", "media", "anchorId"],
  labels: { media: "Side photo" },
  mediaKinds: ["IMAGE"],
  pulls: { text: "Phone, email and address come from Site Settings → Contact.", href: "/admin/settings" },
};
