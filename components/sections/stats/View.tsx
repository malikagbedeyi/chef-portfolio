import { StatsGrid } from "@/components/site/StatsGrid";
import { Container, SectionHeading, SectionShell, onPrimary, type SectionProps } from "@/components/sections/shared";
import { getStats } from "@/lib/data";
import { parseSectionData } from "@/lib/sections";

export async function StatsView({ section, headingLevel }: SectionProps) {
  const d = parseSectionData("STATS", section.data);
  const stats = await getStats();
  if (stats.length === 0) return null;
  return (
    <SectionShell section={section} className="py-20 md:py-24">
      <Container>
        <SectionHeading section={section} headingLevel={headingLevel} />
        <StatsGrid stats={stats} animate={d.animateNumbers} light={onPrimary(section)} />
      </Container>
    </SectionShell>
  );
}
