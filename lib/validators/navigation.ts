import { z } from "zod";
import { linkHref } from "@/lib/validators/site";

export const navItemSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1, "Please write the menu text.").max(40, "Please keep it under 40 characters."),
  href: linkHref.refine((v) => v !== "", "Please choose where this link goes."),
  isButton: z.boolean().default(false),
  newTab: z.boolean().default(false),
  isVisible: z.boolean().default(true),
});
export type NavItemInput = z.input<typeof navItemSchema>;
