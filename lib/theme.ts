import { fontStack } from "@/lib/font-options";

export type ThemeValues = {
  presetName: string;
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  primary: string;
  onPrimary: string;
  accent: string;
  border: string;
  headingFont: string;
  bodyFont: string;
  radius: string; // "none" | "soft" | "round"
  buttonStyle: string; // "solid" | "outline" | "pill"
  animations: boolean;
};

export const RADIUS_VALUES: Record<string, string> = { none: "0px", soft: "10px", round: "22px" };

export const THEME_COLOR_FIELDS: { key: keyof ThemeValues; label: string; help: string }[] = [
  { key: "background", label: "Page background", help: "The main colour behind everything." },
  { key: "surface", label: "Cards & panels", help: "Boxes that sit on top of the page, like dish cards." },
  { key: "text", label: "Main text", help: "Headings and paragraphs." },
  { key: "mutedText", label: "Soft text", help: "Small notes and captions." },
  { key: "primary", label: "Main brand colour", help: "Big buttons, dark bands and key areas." },
  { key: "onPrimary", label: "Text on brand colour", help: "Text that sits on top of the main brand colour." },
  { key: "accent", label: "Highlight colour", help: "Small labels, thin lines and hover details. Use it lightly." },
  { key: "border", label: "Lines & borders", help: "Thin dividers around cards and fields." },
];

/** CSS custom properties for a theme (used for the real site and for the live preview in the dashboard). */
export function themeVars(t: ThemeValues): Record<string, string> {
  const radius = RADIUS_VALUES[t.radius] ?? RADIUS_VALUES.soft;
  const vars: Record<string, string> = {
    "--color-background": t.background,
    "--color-surface": t.surface,
    "--color-text": t.text,
    "--color-muted": t.mutedText,
    "--color-primary": t.primary,
    "--color-on-primary": t.onPrimary,
    "--color-accent": t.accent,
    "--color-border": t.border,
    "--font-heading": fontStack(t.headingFont, "heading"),
    "--font-body": fontStack(t.bodyFont, "body"),
    "--radius": radius,
    "--btn-radius": t.buttonStyle === "pill" ? "9999px" : radius,
  };
  if (t.buttonStyle === "outline") {
    vars["--btn-primary-bg"] = "transparent";
    vars["--btn-primary-fg"] = t.primary;
    vars["--btn-primary-border"] = t.primary;
    vars["--btn-primary-hover-bg"] = t.primary;
    vars["--btn-primary-hover-fg"] = t.onPrimary;
    vars["--btn-primary-hover-border"] = t.primary;
  } else {
    vars["--btn-primary-bg"] = t.primary;
    vars["--btn-primary-fg"] = t.onPrimary;
    vars["--btn-primary-border"] = t.primary;
    vars["--btn-primary-hover-bg"] = "var(--color-primary-hover)";
    vars["--btn-primary-hover-fg"] = t.onPrimary;
    vars["--btn-primary-hover-border"] = "var(--color-primary-hover)";
  }
  return vars;
}

/** The unlayered :root block printed by the root layout. Values are hex colours / known keys only. */
export function themeCss(t: ThemeValues): string {
  const body = Object.entries(themeVars(t))
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
  return `:root{${body}}`;
}

/** Fixed palette for the dashboard so it stays readable whatever theme the website uses. */
export const ADMIN_THEME: ThemeValues = {
  presetName: "admin",
  background: "#F6F5F1",
  surface: "#FFFFFF",
  text: "#1F1D1A",
  mutedText: "#6A665F",
  primary: "#2F4A3A",
  onPrimary: "#FFFFFF",
  accent: "#B8741F",
  border: "#E4E0D8",
  headingFont: "fraunces",
  bodyFont: "manrope",
  radius: "soft",
  buttonStyle: "solid",
  animations: true,
};

// ── Colour maths (contrast warnings in the dashboard) ──────────────────────────────

export function isHex(v: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(v);
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrastRatio(a: string, b: string): number {
  if (!isHex(a) || !isHex(b)) return 21;
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
