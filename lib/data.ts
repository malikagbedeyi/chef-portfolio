import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { mediaSelect, toMediaView, type MediaView } from "@/lib/media";
import { hrefToPageSlug } from "@/lib/site-links";
import type { ThemeValues } from "@/lib/theme";

/*
 * Everything the public website reads. Each function is cached and tagged; the dashboard expires the tags
 * when something is saved (see lib/revalidate.ts), so changes appear straight away without a redeploy.
 */

const media = { select: mediaSelect } as const;

export type Social = { platform: string; url: string };

export type SiteData = {
  siteName: string;
  chefName: string;
  chefTitle: string;
  tagline: string;
  shortBio: string;
  logoText: string | null;
  logo: MediaView | null;
  favicon: MediaView | null;
  chefPortrait: MediaView | null;
  ogImage: MediaView | null;
  email: string;
  phone: string | null;
  whatsapp: string | null;
  location: string | null;
  address: string | null;
  mapUrl: string | null;
  responseTimeText: string | null;
  socials: Social[];
  seoTitle: string;
  seoDescription: string;
  announcementEnabled: boolean;
  announcementText: string | null;
  announcementLink: string | null;
  footerText: string | null;
  copyrightName: string | null;
};

function parseSocials(raw: unknown): Social[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s): s is Social => !!s && typeof s.platform === "string" && typeof s.url === "string" && s.url.length > 0)
    .map((s) => ({ platform: s.platform, url: s.url }));
}

export async function getSite(): Promise<SiteData | null> {
  "use cache";
  cacheTag(TAGS.site, TAGS.media);
  cacheLife("max");
  const s = await prisma.siteSettings.findUnique({
    where: { id: "default" },
    include: { logo: media, favicon: media, chefPortrait: media, ogImage: media },
  });
  if (!s) return null;
  return {
    siteName: s.siteName,
    chefName: s.chefName,
    chefTitle: s.chefTitle,
    tagline: s.tagline,
    shortBio: s.shortBio,
    logoText: s.logoText,
    logo: toMediaView(s.logo),
    favicon: toMediaView(s.favicon),
    chefPortrait: toMediaView(s.chefPortrait),
    ogImage: toMediaView(s.ogImage),
    email: s.email,
    phone: s.phone,
    whatsapp: s.whatsapp,
    location: s.location,
    address: s.address,
    mapUrl: s.mapUrl,
    responseTimeText: s.responseTimeText,
    socials: parseSocials(s.socials),
    seoTitle: s.seoTitle,
    seoDescription: s.seoDescription,
    announcementEnabled: s.announcementEnabled,
    announcementText: s.announcementText,
    announcementLink: s.announcementLink,
    footerText: s.footerText,
    copyrightName: s.copyrightName,
  };
}

export async function getTheme(): Promise<ThemeValues> {
  "use cache";
  cacheTag(TAGS.theme);
  cacheLife("max");
  const t = await prisma.theme.findUnique({ where: { id: "default" } });
  return {
    presetName: t?.presetName ?? "Ivory & Olive",
    background: t?.background ?? "#FAF7F2",
    surface: t?.surface ?? "#FFFFFF",
    text: t?.text ?? "#1C1A17",
    mutedText: t?.mutedText ?? "#6B645B",
    primary: t?.primary ?? "#2F4A3A",
    onPrimary: t?.onPrimary ?? "#FAF7F2",
    accent: t?.accent ?? "#C8873A",
    border: t?.border ?? "#E7E0D5",
    headingFont: t?.headingFont ?? "fraunces",
    bodyFont: t?.bodyFont ?? "manrope",
    radius: t?.radius ?? "soft",
    buttonStyle: t?.buttonStyle ?? "solid",
    animations: t?.animations ?? true,
  };
}

export type NavLink = { id: string; label: string; href: string; isButton: boolean; newTab: boolean };

export async function getPublishedPageSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(TAGS.pages);
  cacheLife("max");
  const pages = await prisma.page.findMany({ where: { isPublished: true }, select: { slug: true } });
  return pages.map((p) => p.slug);
}

/** Header menu: visible items only, and links to unpublished pages are dropped. */
export async function getNav(): Promise<NavLink[]> {
  "use cache";
  cacheTag(TAGS.nav, TAGS.pages);
  cacheLife("max");
  const [items, pages] = await Promise.all([
    prisma.navItem.findMany({ where: { isVisible: true }, orderBy: { order: "asc" } }),
    prisma.page.findMany({ select: { slug: true, isPublished: true } }),
  ]);
  const unpublished = new Set(pages.filter((p) => !p.isPublished).map((p) => p.slug as string));
  return items
    .filter((i) => {
      const slug = hrefToPageSlug(i.href);
      return !(slug && unpublished.has(slug));
    })
    .map((i) => ({ id: i.id, label: i.label, href: i.href, isButton: i.isButton, newTab: i.newTab }));
}

export type PageSection = {
  id: string;
  type: string;
  adminLabel: string | null;
  anchorId: string | null;
  eyebrow: string | null;
  heading: string | null;
  subheading: string | null;
  body: string | null;
  media: MediaView | null;
  media2: MediaView | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  cta2Label: string | null;
  cta2Href: string | null;
  background: "DEFAULT" | "SURFACE" | "PRIMARY" | "MEDIA";
  layout: string | null;
  data: unknown;
};

export type PageData = {
  slug: string;
  title: string;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: MediaView | null;
  isPublished: boolean;
  sections: PageSection[];
};

export async function getPage(slug: string): Promise<PageData | null> {
  "use cache";
  cacheTag(TAGS.page(slug), TAGS.pages, TAGS.media);
  cacheLife("max");
  const p = await prisma.page.findUnique({
    where: { slug: slug as never },
    include: {
      ogImage: media,
      sections: {
        where: { isVisible: true },
        orderBy: { order: "asc" },
        include: { media, media2: media },
      },
    },
  });
  if (!p) return null;
  return {
    slug: p.slug,
    title: p.title,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    ogImage: toMediaView(p.ogImage),
    isPublished: p.isPublished,
    sections: p.sections.map((s) => ({
      id: s.id,
      type: s.type,
      adminLabel: s.adminLabel,
      anchorId: s.anchorId,
      eyebrow: s.eyebrow,
      heading: s.heading,
      subheading: s.subheading,
      body: s.body,
      media: toMediaView(s.media),
      media2: toMediaView(s.media2),
      ctaLabel: s.ctaLabel,
      ctaHref: s.ctaHref,
      cta2Label: s.cta2Label,
      cta2Href: s.cta2Href,
      background: s.background,
      layout: s.layout,
      data: s.data,
    })),
  };
}

// ── Dishes ─────────────────────────────────────────────────────────────────

export type DishView = {
  id: string;
  name: string;
  slug: string;
  description: string;
  story: string | null;
  dietary: string[];
  tags: string[];
  isSignature: boolean;
  isFeatured: boolean;
  category: { id: string; name: string; slug: string } | null;
  media: MediaView | null;
};

export type DishCategoryView = { id: string; name: string; slug: string; description: string | null };

const dishInclude = { media, category: true } as const;

type DishRow = Awaited<ReturnType<typeof prisma.dish.findFirstOrThrow<{ include: typeof dishInclude }>>>;

function toDish(d: DishRow): DishView {
  return {
    id: d.id,
    name: d.name,
    slug: d.slug,
    description: d.description,
    story: d.story,
    dietary: d.dietary,
    tags: d.tags,
    isSignature: d.isSignature,
    isFeatured: d.isFeatured,
    category: d.category ? { id: d.category.id, name: d.category.name, slug: d.category.slug } : null,
    media: toMediaView(d.media as never),
  };
}

export async function getDishCategories(): Promise<DishCategoryView[]> {
  "use cache";
  cacheTag(TAGS.dishes);
  cacheLife("max");
  const cats = await prisma.dishCategory.findMany({ where: { isVisible: true }, orderBy: { order: "asc" } });
  return cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description }));
}

/** Visible dishes, ordered by category then by position. Dishes in a hidden category are left out. */
export async function getDishes(onlyFeatured = false, limit?: number): Promise<DishView[]> {
  "use cache";
  cacheTag(TAGS.dishes, TAGS.media);
  cacheLife("max");
  const rows = await prisma.dish.findMany({
    where: {
      isVisible: true,
      ...(onlyFeatured ? { isFeatured: true } : {}),
      OR: [{ categoryId: null }, { category: { isVisible: true } }],
    },
    include: dishInclude,
  });
  rows.sort(
    (a, b) =>
      (a.category?.order ?? 9999) - (b.category?.order ?? 9999) || a.order - b.order || a.name.localeCompare(b.name),
  );
  const dishes = rows.map(toDish);
  if (onlyFeatured) {
    // Featured rail: signature dishes first, then the rest, each by their own order.
    dishes.sort((a, b) => Number(b.isSignature) - Number(a.isSignature));
  }
  return limit ? dishes.slice(0, limit) : dishes;
}

export async function getDishBySlug(slug: string): Promise<DishView | null> {
  "use cache";
  cacheTag(TAGS.dishes, TAGS.media);
  cacheLife("max");
  const d = await prisma.dish.findFirst({
    where: { slug, isVisible: true, OR: [{ categoryId: null }, { category: { isVisible: true } }] },
    include: dishInclude,
  });
  return d ? toDish(d) : null;
}

// ── Services ───────────────────────────────────────────────────────────────

export type ServiceView = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  priceLabel: string | null;
  duration: string | null;
  guests: string | null;
  includes: string[];
  ctaLabel: string | null;
  isFeatured: boolean;
  media: MediaView | null;
};

export async function getServices(onlyFeatured = false): Promise<ServiceView[]> {
  "use cache";
  cacheTag(TAGS.services, TAGS.media);
  cacheLife("max");
  const rows = await prisma.service.findMany({
    where: { isVisible: true, ...(onlyFeatured ? { isFeatured: true } : {}) },
    orderBy: { order: "asc" },
    include: { media },
  });
  return rows.map((s) => ({ ...s, media: toMediaView(s.media) }));
}

export async function getServiceBySlug(slug: string): Promise<ServiceView | null> {
  "use cache";
  cacheTag(TAGS.services, TAGS.media);
  cacheLife("max");
  const s = await prisma.service.findFirst({ where: { slug, isVisible: true }, include: { media } });
  return s ? { ...s, media: toMediaView(s.media) } : null;
}

// ── Gallery ────────────────────────────────────────────────────────────────

export type GalleryItemView = {
  id: string;
  title: string | null;
  isFeatured: boolean;
  category: { id: string; name: string; slug: string } | null;
  media: MediaView;
};

export async function getGallery(onlyFeatured = false, limit?: number): Promise<GalleryItemView[]> {
  "use cache";
  cacheTag(TAGS.gallery, TAGS.media);
  cacheLife("max");
  const rows = await prisma.galleryItem.findMany({
    where: {
      isVisible: true,
      ...(onlyFeatured ? { isFeatured: true } : {}),
      OR: [{ categoryId: null }, { category: { isVisible: true } }],
    },
    orderBy: { order: "asc" },
    include: { media, category: true },
    ...(limit ? { take: limit } : {}),
  });
  return rows.flatMap((g) => {
    const m = toMediaView(g.media);
    if (!m) return [];
    return [
      {
        id: g.id,
        title: g.title,
        isFeatured: g.isFeatured,
        category: g.category ? { id: g.category.id, name: g.category.name, slug: g.category.slug } : null,
        media: m,
      },
    ];
  });
}

export async function getGalleryCategories(): Promise<{ id: string; name: string; slug: string }[]> {
  "use cache";
  cacheTag(TAGS.gallery);
  cacheLife("max");
  const cats = await prisma.galleryCategory.findMany({ where: { isVisible: true }, orderBy: { order: "asc" } });
  return cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug }));
}

// ── Reviews, press, journey, numbers, FAQs ─────────────────────────────────

export type TestimonialView = {
  id: string;
  quote: string;
  author: string;
  role: string | null;
  rating: number;
  avatar: MediaView | null;
};

export async function getTestimonials(): Promise<TestimonialView[]> {
  "use cache";
  cacheTag(TAGS.testimonials, TAGS.media);
  cacheLife("max");
  const rows = await prisma.testimonial.findMany({
    where: { isVisible: true },
    orderBy: { order: "asc" },
    include: { avatar: media },
  });
  return rows.map((t) => ({
    id: t.id,
    quote: t.quote,
    author: t.author,
    role: t.role,
    rating: t.rating,
    avatar: toMediaView(t.avatar),
  }));
}

export type PressView = {
  id: string;
  type: "PRESS" | "AWARD" | "FEATURE";
  outlet: string;
  title: string;
  quote: string | null;
  url: string | null;
  date: Date | null;
  logo: MediaView | null;
};

export async function getPress(): Promise<PressView[]> {
  "use cache";
  cacheTag(TAGS.press, TAGS.media);
  cacheLife("max");
  const rows = await prisma.pressItem.findMany({
    where: { isVisible: true },
    orderBy: { order: "asc" },
    include: { logo: media },
  });
  return rows.map((p) => ({
    id: p.id,
    type: p.type,
    outlet: p.outlet,
    title: p.title,
    quote: p.quote,
    url: p.url,
    date: p.date,
    logo: toMediaView(p.logo),
  }));
}

export type TimelineView = {
  id: string;
  year: string;
  title: string;
  place: string | null;
  description: string;
  media: MediaView | null;
};

export async function getTimeline(): Promise<TimelineView[]> {
  "use cache";
  cacheTag(TAGS.timeline, TAGS.media);
  cacheLife("max");
  const rows = await prisma.timelineEntry.findMany({
    where: { isVisible: true },
    orderBy: { order: "asc" },
    include: { media },
  });
  return rows.map((t) => ({
    id: t.id,
    year: t.year,
    title: t.title,
    place: t.place,
    description: t.description,
    media: toMediaView(t.media),
  }));
}

export async function getStats(): Promise<{ id: string; value: string; label: string }[]> {
  "use cache";
  cacheTag(TAGS.stats);
  cacheLife("max");
  const rows = await prisma.stat.findMany({ where: { isVisible: true }, orderBy: { order: "asc" } });
  return rows.map((s) => ({ id: s.id, value: s.value, label: s.label }));
}

export async function getFaqs(): Promise<{ id: string; question: string; answer: string }[]> {
  "use cache";
  cacheTag(TAGS.faqs);
  cacheLife("max");
  const rows = await prisma.faq.findMany({ where: { isVisible: true }, orderBy: { order: "asc" } });
  return rows.map((f) => ({ id: f.id, question: f.question, answer: f.answer }));
}
