import { z } from "zod";

export const reviewSchema = z.object({
  id: z.string().optional(),
  quote: z.string().trim().min(3, "Please add what the guest said.").max(1200, "Please keep this under 1,200 characters."),
  author: z.string().trim().min(2, "Please add the guest's name.").max(120, "Please keep the name under 120 characters."),
  role: z.string().trim().max(160, "Please keep this under 160 characters.").default(""),
  avatarId: z.string().nullable().default(null),
  rating: z.number().int().min(1, "Please choose a star rating.").max(5).default(5),
  isFeatured: z.boolean().default(true),
  isVisible: z.boolean().default(true),
});
export type ReviewInput = z.input<typeof reviewSchema>;
