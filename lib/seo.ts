import type { Metadata } from "next";
import { getPage, getSite } from "@/lib/data";
import type { MediaView } from "@/lib/media";

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return `${siteUrl()}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

function ogImages(m: MediaView | null | undefined) {
  if (!m) return undefined;
  const src = m.kind === "VIDEO" ? m.posterUrl : m.url;
  if (!src) return undefined;
  return [{ url: absoluteUrl(src), width: m.width ?? undefined, height: m.height ?? undefined, alt: m.alt || undefined }];
}

/** Title, description, share image and canonical address for a page — all from the database. */
export async function pageMetadata(slug: string, path: string): Promise<Metadata> {
  const [page, site] = await Promise.all([getPage(slug), getSite()]);
  if (!page || !page.isPublished) return { title: "Page not found", robots: { index: false } };
  const siteName = site?.siteName ?? "";
  const title = page.seoTitle || (siteName ? `${page.title} — ${siteName}` : page.title);
  const description = page.seoDescription || site?.seoDescription || undefined;
  const images = ogImages(page.ogImage ?? site?.ogImage);
  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: { type: "website", url: absoluteUrl(path), title, description, siteName, images },
    twitter: { card: "summary_large_image", title, description, images: images?.map((i) => i.url) },
  };
}
