import { TestimonialCard, TestimonialCarousel } from "@/components/site/TestimonialCarousel";
import { Stagger, StaggerItem } from "@/components/site/motion";
import { Container, SectionHeading, SectionShell, onPrimary, type SectionProps } from "@/components/sections/shared";
import { getTestimonials } from "@/lib/data";
import { parseSectionData } from "@/lib/sections";

export async function TestimonialsView({ section, headingLevel }: SectionProps) {
  const d = parseSectionData("TESTIMONIALS", section.data);
  const items = await getTestimonials();
  if (items.length === 0) return null;
  const light = onPrimary(section);
  return (
    <SectionShell section={section}>
      <Container>
        <SectionHeading section={section} headingLevel={headingLevel} align={d.style === "carousel" ? "center" : "left"} />
        {d.style === "grid" ? (
          <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((t) => (
              <StaggerItem key={t.id}>
                <TestimonialCard t={t} light={light} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <TestimonialCarousel items={items} light={light} />
        )}
      </Container>
    </SectionShell>
  );
}
