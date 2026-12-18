import { z } from "zod";

export const journeySchema = z.object({
  id: z.string().optional(),
  year: z.string().trim().min(1, "Please add the year, like 2014 or 2014–2017.").max(30, "Please keep this under 30 characters."),
  title: z.string().trim().min(2, "Please add a title.").max(160, "Please keep this under 160 characters."),
  place: z.string().trim().max(120, "Please keep this under 120 characters.").default(""),
  description: z.string().trim().min(3, "Please add a few words about this step.").max(1500, "Please keep this under 1,500 characters."),
  mediaId: z.string().nullable().default(null),
  isVisible: z.boolean().default(true),
});
export type JourneyInput = z.input<typeof journeySchema>;
