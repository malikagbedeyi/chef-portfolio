import { Quote } from "lucide-react";
import { Reveal } from "@/components/site/motion";
import { Container, SectionShell, onPrimary, type SectionProps } from "@/components/sections/shared";
import { cn } from "@/lib/cn";

export function QuoteView({ section }: SectionProps) {
  const light = onPrimary(section);
  if (!section.heading) return null;
  return (
    <SectionShell section={section} className="py-24 md:py-36">
      <Container narrow className="text-center">
        <Reveal>
          <Quote className={cn("mx-auto size-10 rotate-180", light ? "text-on-primary/40" : "text-accent")} aria-hidden />
        </Reveal>
        <Reveal delay={0.08}>
          <blockquote className="mt-7 font-heading text-[1.9rem] font-normal leading-[1.25] sm:text-4xl lg:text-[2.7rem]">
            “{section.heading}”
          </blockquote>
        </Reveal>
        {section.subheading && (
          <Reveal delay={0.16}>
            <p className={cn("mt-8 text-sm font-bold uppercase tracking-[0.2em]", light ? "text-on-primary/70" : "text-muted")}>— {section.subheading}</p>
          </Reveal>
        )}
      </Container>
    </SectionShell>
  );
}
