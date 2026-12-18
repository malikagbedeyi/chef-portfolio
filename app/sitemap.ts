import type { MetadataRoute } from "next";
import { getDishes, getPublishedPageSlugs, getServices } from "@/lib/data";
import { PAGE_SLUG_TO_HREF } from "@/lib/site-links";
import { absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, dishes, services] = await Promise.all([getPublishedPageSlugs(), getDishes(), getServices()]);
  const pages = slugs.map((s) => ({ url: absoluteUrl(PAGE_SLUG_TO_HREF[s] ?? "/"), changeFrequency: "weekly" as const, priority: s === "HOME" ? 1 : 0.7 }));
  const published = new Set(slugs);
  return [
    ...pages,
    ...(published.has("MENUS") ? dishes.map((d) => ({ url: absoluteUrl(`/menus/${d.slug}`), changeFrequency: "monthly" as const, priority: 0.5 })) : []),
    ...(published.has("EXPERIENCES") ? services.map((s) => ({ url: absoluteUrl(`/experiences/${s.slug}`), changeFrequency: "monthly" as const, priority: 0.6 })) : []),
  ];
}
