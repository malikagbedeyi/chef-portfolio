import { FaqList } from "@/components/site/FaqList";
import { Container, SectionHeading, SectionShell, type SectionProps } from "@/components/sections/shared";
import { getFaqs } from "@/lib/data";

export async function FaqView({ section, headingLevel }: SectionProps) {
  const faqs = await getFaqs();
  if (faqs.length === 0) return null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
  return (
    <SectionShell section={section}>
      <Container narrow>
        <SectionHeading section={section} headingLevel={headingLevel} />
        <FaqList faqs={faqs} />
      </Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </SectionShell>
  );
}
