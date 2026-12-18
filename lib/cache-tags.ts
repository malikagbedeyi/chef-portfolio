/** Cache tags for the public site. Every dashboard save invalidates the tags it touched (see lib/revalidate.ts). */
export const TAGS = {
  site: "site",
  theme: "theme",
  nav: "nav",
  media: "media",
  dishes: "dishes",
  services: "services",
  gallery: "gallery",
  testimonials: "testimonials",
  press: "press",
  timeline: "timeline",
  stats: "stats",
  faqs: "faqs",
  pages: "pages",
  page: (slug: string) => `page:${slug}`,
} as const;
