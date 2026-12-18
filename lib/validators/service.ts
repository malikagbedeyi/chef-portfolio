import { z } from "zod";

const lines = z
  .array(z.string().max(200, "Please keep each line under 200 characters."))
  .max(30)
  .transform((a) => a.map((s) => s.trim()).filter(Boolean))
  .default([]);

export const serviceCreateSchema = z.object({
  title: z.string().trim().min(2, "Please give the experience a name.").max(120, "Please keep the name under 120 characters."),
  summary: z.string().trim().min(3, "Please add a short summary.").max(300, "Please keep this under 300 characters."),
  mediaId: z.string().nullable().default(null),
});
export type ServiceCreateInput = z.input<typeof serviceCreateSchema>;

export const serviceSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(2, "Please give the experience a name.").max(120, "Please keep the name under 120 characters."),
  slug: z.string().trim().max(80, "Please keep the web address under 80 characters.").default(""),
  summary: z.string().trim().min(3, "Please add a short summary.").max(300, "Please keep this under 300 characters."),
  description: z.string().trim().min(3, "Please describe the experience.").max(5000, "Please keep this under 5,000 characters."),
  mediaId: z.string().nullable().default(null),
  priceLabel: z.string().trim().max(80, "Please keep this under 80 characters.").default(""),
  duration: z.string().trim().max(60, "Please keep this under 60 characters.").default(""),
  guests: z.string().trim().max(60, "Please keep this under 60 characters.").default(""),
  includes: lines,
  ctaLabel: z.string().trim().max(40, "Please keep the button text under 40 characters.").default(""),
  isFeatured: z.boolean().default(true),
  isVisible: z.boolean().default(true),
});
export type ServiceInput = z.input<typeof serviceSchema>;
