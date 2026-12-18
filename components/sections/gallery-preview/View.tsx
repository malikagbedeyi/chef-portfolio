import { GalleryGrid } from "@/components/site/GalleryGrid";
import { Reveal } from "@/components/site/motion";
import { Container, SectionHeading, SectionShell, TextLink, type SectionProps } from "@/components/sections/shared";
import { getGallery, getGalleryCategories } from "@/lib/data";
import { parseSectionData } from "@/lib/sections";

export async function GalleryPreviewView({ section, headingLevel }: SectionProps) {
  const d = parseSectionData("GALLERY_PREVIEW", section.data);
  const all = d.mode === "all";
  const [items, categories] = await Promise.all([getGallery(!all, all ? undefined : d.limit), getGalleryCategories()]);
  return (
    <SectionShell section={section}>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading section={section} headingLevel={headingLevel} />
          {section.ctaLabel && section.ctaHref && (
            <Reveal className="mb-12 md:mb-16">
              <TextLink href={section.ctaHref}>{section.ctaLabel}</TextLink>
            </Reveal>
          )}
        </div>
        {items.length === 0 ? <p className="text-muted">Photos will appear here soon.</p> : <GalleryGrid items={items} categories={categories} showFilters={d.showFilters} />}
      </Container>
    </SectionShell>
  );
}
