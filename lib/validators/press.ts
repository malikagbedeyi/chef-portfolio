import { z } from "zod";

export const PRESS_TYPES = ["PRESS", "AWARD", "FEATURE"] as const;
export const PRESS_TYPE_LABEL: Record<(typeof PRESS_TYPES)[number], string> = {
  PRESS: "In the press",
  AWARD: "Award",
  FEATURE: "Feature",
};

/** Adds https:// when the owner pastes "example.com/article". Empty stays empty. */
function normaliseLink(raw: string): string {
  const v = raw.trim();
  if (!v) return "";
  return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
}

export const pressSchema = z.object({
  id: z.string().optional(),
  type: z.enum(PRESS_TYPES, { error: "Please choose a type." }).default("PRESS"),
  outlet: z.string().trim().min(2, "Please add the name of the publication or award.").max(160, "Please keep this under 160 characters."),
  title: z.string().trim().min(2, "Please add a headline or title.").max(300, "Please keep this under 300 characters."),
  quote: z.string().trim().max(600, "Please keep this under 600 characters.").default(""),
  url: z
    .string()
    .default("")
    .transform(normaliseLink)
    .refine((v) => v === "" || /^https?:\/\/[^\s/]+\.[^\s/]+/i.test(v), "Please paste a full link, like https://example.com/article."),
  date: z
    .string()
    .default("")
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Please choose a valid date."),
  logoId: z.string().nullable().default(null),
  isVisible: z.boolean().default(true),
});
export type PressInput = z.input<typeof pressSchema>;
