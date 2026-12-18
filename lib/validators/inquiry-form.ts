import { z } from "zod";

/** Booking / contact form. Shared by the browser form and the server action. */
export const inquiryFormSchema = z.object({
  name: z.string().trim().min(2, "Please tell us your name.").max(120),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200),
  phone: z.string().trim().max(40).optional().default(""),
  eventType: z.string().trim().max(120).optional().default(""),
  eventDate: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Please choose a valid date."),
  guests: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((v) => v === "" || (/^\d{1,5}$/.test(v) && Number(v) >= 1), "Please enter the number of guests as a whole number."),
  location: z.string().trim().max(200).optional().default(""),
  budget: z.string().trim().max(80).optional().default(""),
  message: z.string().trim().min(10, "Please tell us a little more (at least a sentence).").max(4000),
  /** Honeypot: real visitors never see or fill this. */
  website: z.string().max(200).optional().default(""),
});
export type InquiryFormInput = z.input<typeof inquiryFormSchema>;
