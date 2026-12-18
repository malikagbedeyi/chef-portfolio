import { Markdown } from "@/lib/markdown";
import { Reveal } from "@/components/site/motion";
import { Container, SectionHeading, SectionShell, type SectionProps } from "@/components/sections/shared";

export function RichTextView({ section, headingLevel }: SectionProps) {
  return (
    <SectionShell section={section}>
      <Container narrow>
        <SectionHeading section={section} headingLevel={headingLevel} className="!mb-8" />
        {section.body && (
          <Reveal>
            <Markdown source={section.body} className="prose-site text-[1.075rem] leading-[1.8] text-text-soft" />
          </Reveal>
        )}
      </Container>
    </SectionShell>
  );
}
