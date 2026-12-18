import {
  Fraunces,
  Cormorant_Garamond,
  Playfair_Display,
  Bodoni_Moda,
  DM_Serif_Display,
  Manrope,
  Inter,
  DM_Sans,
  Jost,
  Outfit,
} from "next/font/google";

/*
 * The curated font list. Each font exposes a CSS variable (e.g. --font-fraunces); the Theme picks which two
 * are used through --font-heading / --font-body (see lib/theme.ts). (`preload: false` means the browser only
 * downloads the font files that are actually painted on the page, not all ten.)
 */

const fraunces = Fraunces({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-fraunces", axes: ["opsz"] });
const cormorant = Cormorant_Garamond({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-cormorant", weight: ["400", "500", "600", "700"] });
const playfair = Playfair_Display({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-playfair" });
const bodoni = Bodoni_Moda({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-bodoni" });
const dmserif = DM_Serif_Display({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-dmserif", weight: "400" });

const manrope = Manrope({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-manrope" });
const inter = Inter({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-inter" });
const dmsans = DM_Sans({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-dmsans" });
const jost = Jost({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-jost" });
const outfit = Outfit({ display: "swap", preload: false, subsets: ["latin"], variable: "--font-outfit" });

/** All variable classes, to be placed on <html>. */
export const fontVariableClasses = [
  fraunces, cormorant, playfair, bodoni, dmserif, manrope, inter, dmsans, jost, outfit,
]
  .map((f) => f.variable)
  .join(" ");
