import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { mediaSelect, toMediaView } from "@/lib/media";
import { parseSectionData, SECTION_TYPE_KEYS, type SectionTypeKey } from "@/lib/sections";
import { PAGE_LINKS } from "@/lib/site-links";
import { PageEditor } from "@/components/admin/pages/PageEditor";
import type { SectionRow } from "@/components/admin/pages/types";

export const metadata: Metadata = { title: "Edit page" };

function siteHost(): string {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "").host;
  } catch {
    return "www.yourwebsite.com";
  }
}

export default async function EditPageScreen({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const link = PAGE_LINKS.find((p) => p.slug.toLowerCase() === slug);
  if (!link) notFound();

  const page = await prisma.page.findUnique({
    where: { slug: link.slug as never },
    include: {
      ogImage: { select: mediaSelect },
      sections: { orderBy: { order: "asc" }, include: { media: { select: mediaSelect }, media2: { select: mediaSelect } } },
    },
  });
  if (!page) notFound();

  const sections: SectionRow[] = page.sections
    .filter((s) => (SECTION_TYPE_KEYS as string[]).includes(s.type))
    .map((s) => ({
      id: s.id,
      type: s.type as SectionTypeKey,
      isVisible: s.isVisible,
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
      data: parseSectionData(s.type as SectionTypeKey, s.data) as Record<string, unknown>,
    }));

  return (
    <PageEditor
      page={{ slug: page.slug, title: page.title, seoTitle: page.seoTitle, seoDescription: page.seoDescription, ogImage: toMediaView(page.ogImage), isPublished: page.isPublished }}
      sections={sections}
      path={link.href}
      siteHost={siteHost()}
    />
  );
}
