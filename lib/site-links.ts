/** The website's own pages, used by link pickers in the dashboard and to map menu links to pages. */
export const PAGE_LINKS: { slug: string; label: string; href: string }[] = [
  { slug: "HOME", label: "Home", href: "/" },
  { slug: "ABOUT", label: "About", href: "/about" },
  { slug: "MENUS", label: "Menus", href: "/menus" },
  { slug: "EXPERIENCES", label: "Experiences", href: "/experiences" },
  { slug: "GALLERY", label: "Gallery", href: "/gallery" },
  { slug: "PRESS", label: "Press", href: "/press" },
  { slug: "CONTACT", label: "Contact / Book the Chef", href: "/contact" },
];

export const PAGE_SLUG_TO_HREF: Record<string, string> = Object.fromEntries(PAGE_LINKS.map((p) => [p.slug, p.href]));

export function hrefToPageSlug(href: string): string | null {
  const clean = href.split("#")[0].split("?")[0].replace(/\/+$/, "") || "/";
  return PAGE_LINKS.find((p) => p.href === clean)?.slug ?? null;
}

export function isExternalHref(href: string): boolean {
  return /^(https?:)?\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:");
}

/** Social platforms offered in Site Settings. */
export const SOCIAL_PLATFORMS: { value: string; label: string }[] = [
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "youtube", label: "YouTube" },
  { value: "facebook", label: "Facebook" },
  { value: "x", label: "X (Twitter)" },
  { value: "linkedin", label: "LinkedIn" },
];
