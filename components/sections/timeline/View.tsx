import { TimelineList } from "@/components/site/TimelineList";
import { Container, SectionHeading, SectionShell, type SectionProps } from "@/components/sections/shared";
import { getTimeline } from "@/lib/data";

export async function TimelineView({ section, headingLevel }: SectionProps) {
  const entries = await getTimeline();
  if (entries.length === 0) return null;
  return (
    <SectionShell section={section}>
      <Container>
        <SectionHeading section={section} headingLevel={headingLevel} align="center" />
        <TimelineList entries={entries} />
      </Container>
    </SectionShell>
  );
}
