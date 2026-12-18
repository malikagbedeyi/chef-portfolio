import { z } from "zod";

export const faqSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(3, "Please write the question.").max(300),
  answer: z.string().trim().min(3, "Please write the answer.").max(3000),
  isVisible: z.boolean().default(true),
});
export type FaqInput = z.input<typeof faqSchema>;
