/** Plain metadata about the curated fonts. Safe to import from client components. */

export type FontOption = {
  key: string;
  label: string;
  kind: "heading" | "body";
  /** CSS variable set by next/font (see lib/fonts.ts) */
  cssVar: string;
  fallback: string;
};

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = "ui-sans-serif, system-ui, sans-serif";

export const HEADING_FONTS: FontOption[] = [
  { key: "fraunces", label: "Fraunces", kind: "heading", cssVar: "--font-fraunces", fallback: SERIF },
  { key: "cormorant", label: "Cormorant Garamond", kind: "heading", cssVar: "--font-cormorant", fallback: SERIF },
  { key: "playfair", label: "Playfair Display", kind: "heading", cssVar: "--font-playfair", fallback: SERIF },
  { key: "bodoni", label: "Bodoni Moda", kind: "heading", cssVar: "--font-bodoni", fallback: SERIF },
  { key: "dmserif", label: "DM Serif Display", kind: "heading", cssVar: "--font-dmserif", fallback: SERIF },
];

export const BODY_FONTS: FontOption[] = [
  { key: "manrope", label: "Manrope", kind: "body", cssVar: "--font-manrope", fallback: SANS },
  { key: "inter", label: "Inter", kind: "body", cssVar: "--font-inter", fallback: SANS },
  { key: "dmsans", label: "DM Sans", kind: "body", cssVar: "--font-dmsans", fallback: SANS },
  { key: "jost", label: "Jost", kind: "body", cssVar: "--font-jost", fallback: SANS },
  { key: "outfit", label: "Outfit", kind: "body", cssVar: "--font-outfit", fallback: SANS },
];

const ALL = [...HEADING_FONTS, ...BODY_FONTS];

export function fontStack(key: string, kind: "heading" | "body"): string {
  const found = ALL.find((f) => f.key === key && f.kind === kind) ?? (kind === "heading" ? HEADING_FONTS[0] : BODY_FONTS[0]);
  return `var(${found.cssVar}), ${found.fallback}`;
}
