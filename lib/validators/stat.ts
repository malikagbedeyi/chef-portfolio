import { z } from "zod";

export const statSchema = z.object({
  id: z.string().optional(),
  value: z.string().trim().min(1, "Please add the number, like 14 or 600+.").max(20, "Please keep this under 20 characters."),
  label: z.string().trim().min(2, "Please add a label.").max(100, "Please keep this under 100 characters."),
  isVisible: z.boolean().default(true),
});
export type StatInput = z.input<typeof statSchema>;
