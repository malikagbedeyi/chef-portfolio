import type { ThemeValues } from "@/lib/theme";

/** One-click looks offered in Dashboard → Theme & Colours. Kept in code, not in the database. */
export type ThemePreset = Pick<
  ThemeValues,
  "presetName" | "background" | "surface" | "text" | "mutedText" | "primary" | "onPrimary" | "accent" | "border" | "headingFont" | "bodyFont"
>;

export const THEME_PRESETS: ThemePreset[] = [
  { presetName: "Ivory & Olive", background: "#FAF7F2", surface: "#FFFFFF", text: "#1C1A17", mutedText: "#6B645B", primary: "#2F4A3A", onPrimary: "#FAF7F2", accent: "#C8873A", border: "#E7E0D5", headingFont: "fraunces", bodyFont: "manrope" },
  { presetName: "Terracotta Kitchen", background: "#FBF6F1", surface: "#FFFFFF", text: "#2A1E18", mutedText: "#76655A", primary: "#B4532A", onPrimary: "#FFF8F2", accent: "#3E5C4B", border: "#EBDDD1", headingFont: "cormorant", bodyFont: "inter" },
  { presetName: "Coastal", background: "#F6F8F8", surface: "#FFFFFF", text: "#14222B", mutedText: "#5A6B75", primary: "#1F4E6B", onPrimary: "#F4F9FB", accent: "#D79B4A", border: "#DCE5E8", headingFont: "playfair", bodyFont: "dmsans" },
  { presetName: "Champagne", background: "#FFFDF8", surface: "#FFFFFF", text: "#1E1B16", mutedText: "#716A5E", primary: "#1E1B16", onPrimary: "#FFFDF8", accent: "#B8964E", border: "#ECE6D8", headingFont: "bodoni", bodyFont: "jost" },
  { presetName: "Charcoal & Brass", background: "#121110", surface: "#1C1A18", text: "#F3EEE6", mutedText: "#A59D91", primary: "#C9A25E", onPrimary: "#121110", accent: "#C9A25E", border: "#2E2B27", headingFont: "cormorant", bodyFont: "manrope" },
];

export function findPreset(name: string): ThemePreset | undefined {
  return THEME_PRESETS.find((p) => p.presetName === name);
}
