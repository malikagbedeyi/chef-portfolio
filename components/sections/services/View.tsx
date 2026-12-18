import Link from "next/link";
import { Check, Clock, Users, Wallet } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import { Reveal } from "@/components/site/motion";
import { Container, SectionHeading, SectionShell, TextLink, type SectionProps } from "@/components/sections/shared";
import { getServices } from "@/lib/data";
import { parseSectionData } from "@/lib/sections";
import { cn } from "@/lib/cn";

export async function ServicesView({ section, headingLevel }: SectionProps) {
  const d = parseSectionData("SERVICES", section.data);
  const detailed = d.mode === "all-detailed";
  const services = await getServices(!detailed);
  return (
    <SectionShell section={section}>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading section={section} headingLevel={headingLevel} />
          {!detailed && section.ctaLabel && section.ctaHref && (
            <Reveal className="mb-12 md:mb-16">
              <TextLink href={section.ctaHref}>{section.ctaLabel}</TextLink>
            </Reveal>
          )}
        </div>
        <div className="space-y-20 md:space-y-28">
          {services.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <article key={s.id} className="grid items-center gap-8 md:gap-14 lg:grid-cols-2 lg:gap-20">
                <Reveal className={cn(flip && "lg:order-2")} y={40}>
                  <Link href={`/experiences/${s.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-theme-lg bg-border" aria-label={s.title}>
                    {s.media && <MediaImage media={s.media} sizes="(max-width: 1024px) 92vw, 46vw" className="transition-transform duration-[1.4s] ease-out group-hover:scale-105" />}
                  </Link>
                </Reveal>
                <div className={cn(flip && "lg:order-1")}>
                  <Reveal>
                    <p className="eyebrow">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-3 text-[2rem] sm:text-4xl lg:text-[2.6rem]">{s.title}</h3>
                    <div className="rule-accent mt-5" />
                    <p className="mt-5 text-[1.05rem] leading-[1.75] text-text-soft">{detailed ? s.description : s.summary}</p>
                  </Reveal>
                  {detailed && s.includes.length > 0 && (
                    <Reveal delay={0.08}>
                      <ul className="mt-6 space-y-2.5">
                        {s.includes.map((inc) => (
                          <li key={inc} className="flex gap-3 text-[0.98rem]">
                            <Check className="mt-1 size-4 shrink-0 text-accent" aria-hidden />
                            {inc}
                          </li>
                        ))}
                      </ul>
                    </Reveal>
                  )}
                  <Reveal delay={0.12}>
                    <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-2 text-sm text-muted">
                      {s.duration && <li className="flex items-center gap-2"><Clock className="size-4" aria-hidden /> {s.duration}</li>}
                      {s.guests && <li className="flex items-center gap-2"><Users className="size-4" aria-hidden /> {s.guests}</li>}
                      {s.priceLabel && <li className="flex items-center gap-2"><Wallet className="size-4" aria-hidden /> {s.priceLabel}</li>}
                    </ul>
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                      <Link href={`/contact?service=${encodeURIComponent(s.slug)}`} className="btn btn-primary">
                        {s.ctaLabel || "Enquire"}
                      </Link>
                      <TextLink href={`/experiences/${s.slug}`}>Read more</TextLink>
                    </div>
                  </Reveal>
                </div>
              </article>
            );
          })}
          {services.length === 0 && <p className="text-muted">Experiences will appear here soon.</p>}
        </div>
      </Container>
    </SectionShell>
  );
}
