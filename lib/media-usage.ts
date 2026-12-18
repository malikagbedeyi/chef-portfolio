import "server-only";
import { prisma } from "@/lib/prisma";

export type MediaUse = { label: string; href: string };

const PAGE_LABEL: Record<string, string> = {
  HOME: "Home",
  ABOUT: "About",
  MENUS: "Menus",
  EXPERIENCES: "Experiences",
  GALLERY: "Gallery",
  PRESS: "Press",
  CONTACT: "Contact",
};

/** Everywhere a media item is used, in plain words with a link to the place where it can be changed. */
export async function findMediaUsage(id: string): Promise<MediaUse[]> {
  const [site, pages, sections, dishes, services, gallery, testimonials, press, timeline] = await Promise.all([
    prisma.siteSettings.findFirst({
      where: { OR: [{ logoId: id }, { faviconId: id }, { chefPortraitId: id }, { ogImageId: id }] },
      select: { logoId: true, faviconId: true, chefPortraitId: true, ogImageId: true },
    }),
    prisma.page.findMany({ where: { ogImageId: id }, select: { slug: true } }),
    prisma.section.findMany({
      where: { OR: [{ mediaId: id }, { media2Id: id }] },
      select: { adminLabel: true, type: true, page: { select: { slug: true } } },
    }),
    prisma.dish.findMany({ where: { mediaId: id }, select: { name: true } }),
    prisma.service.findMany({ where: { mediaId: id }, select: { title: true } }),
    prisma.galleryItem.findMany({ where: { mediaId: id }, select: { title: true } }),
    prisma.testimonial.findMany({ where: { avatarId: id }, select: { author: true } }),
    prisma.pressItem.findMany({ where: { logoId: id }, select: { outlet: true } }),
    prisma.timelineEntry.findMany({ where: { mediaId: id }, select: { title: true } }),
  ]);
  const uses: MediaUse[] = [];
  if (site) {
    if (site.logoId === id) uses.push({ label: "Site Settings › Logo", href: "/admin/settings" });
    if (site.faviconId === id) uses.push({ label: "Site Settings › Browser icon", href: "/admin/settings" });
    if (site.chefPortraitId === id) uses.push({ label: "Site Settings › Portrait", href: "/admin/settings" });
    if (site.ogImageId === id) uses.push({ label: "Site Settings › Share image", href: "/admin/settings" });
  }
  for (const p of pages) uses.push({ label: `${PAGE_LABEL[p.slug] ?? p.slug} › Share image`, href: `/admin/pages/${p.slug.toLowerCase()}` });
  for (const s of sections) {
    uses.push({ label: `${PAGE_LABEL[s.page.slug] ?? s.page.slug} › ${s.adminLabel || s.type}`, href: `/admin/pages/${s.page.slug.toLowerCase()}` });
  }
  for (const d of dishes) uses.push({ label: `Dish › ${d.name}`, href: "/admin/dishes" });
  for (const s of services) uses.push({ label: `Experience › ${s.title}`, href: "/admin/experiences" });
  for (const g of gallery) uses.push({ label: `Gallery › ${g.title || "Untitled"}`, href: "/admin/gallery" });
  for (const t of testimonials) uses.push({ label: `Review › ${t.author}`, href: "/admin/reviews" });
  for (const p of press) uses.push({ label: `Press › ${p.outlet}`, href: "/admin/press" });
  for (const t of timeline) uses.push({ label: `Journey › ${t.title}`, href: "/admin/journey" });
  return uses;
}
