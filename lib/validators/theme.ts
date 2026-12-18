import { z } from "zod";
import { BODY_FONTS, HEADING_FONTS } from "@/lib/font-options";

const hex = z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "Please use a colour like #2F4A3A.").transform((v) => v.toUpperCase());

export const themeSchema = z.object({
  presetName: z.string().trim().min(1).max(60),
  background: hex,
  surface: hex,
  text: hex,
  mutedText: hex,
  primary: hex,
  onPrimary: hex,
  accent: hex,
  border: hex,
  headingFont: z.enum(HEADING_FONTS.map((f) => f.key) as [string, ...string[]]),
  bodyFont: z.enum(BODY_FONTS.map((f) => f.key) as [string, ...string[]]),
  radius: z.enum(["none", "soft", "round"]),
  buttonStyle: z.enum(["solid", "outline", "pill"]),
  animations: z.boolean(),
});
export type ThemeInput = z.input<typeof themeSchema>;
