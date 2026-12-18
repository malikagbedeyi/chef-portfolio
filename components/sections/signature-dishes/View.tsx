import { DishMenu } from "@/components/site/DishMenu";
import { DishRail } from "@/components/site/DishRail";
import { Reveal } from "@/components/site/motion";
import { Container, SectionHeading, SectionShell, TextLink, type SectionProps } from "@/components/sections/shared";
import { getDishCategories, getDishes } from "@/lib/data";
import { parseSectionData } from "@/lib/sections";

export async function SignatureDishesView({ section, headingLevel }: SectionProps) {
  const d = parseSectionData("SIGNATURE_DISHES", section.data);
  const all = d.mode === "all-by-category";
  const [dishes, categories] = await Promise.all([getDishes(!all, all ? undefined : d.limit), all ? getDishCategories() : Promise.resolve([])]);
  return (
    <SectionShell section={section}>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading section={section} headingLevel={headingLevel} />
          {!all && section.ctaLabel && section.ctaHref && (
            <Reveal className="mb-12 md:mb-16">
              <TextLink href={section.ctaHref}>{section.ctaLabel}</TextLink>
            </Reveal>
          )}
        </div>
        {dishes.length === 0 ? (
          <p className="text-muted">Dishes will appear here soon.</p>
        ) : all ? (
          <DishMenu dishes={dishes} categories={categories} showFilters={d.showFilters} />
        ) : (
          <DishRail dishes={dishes} />
        )}
      </Container>
    </SectionShell>
  );
}
