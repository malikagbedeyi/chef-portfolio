import { ArrowUpRight, Award, Newspaper } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import { Stagger, StaggerItem } from "@/components/site/motion";
import { Container, SectionHeading, SectionShell, type SectionProps } from "@/components/sections/shared";
import { getPress, type PressView } from "@/lib/data";
import { parseSectionData } from "@/lib/sections";

const TYPE_LABEL = { PRESS: "In the press", AWARD: "Award", FEATURE: "Feature" } as const;

function formatDate(d: Date | null): string {
  return d ? new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "";
}

function Marquee({ items }: { items: PressView[] }) {
  // repeat so the strip is always wider than the screen, then twice more for the seamless loop
  const base = items.length >= 6 ? items : Array.from({ length: Math.ceil(6 / items.length) * items.length }, (_, i) => items[i % items.length]!);
  const loop = [...base, ...base];
  return (
    <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]" role="list" aria-label="Where you may have seen the chef">
      <div className="animate-marquee flex items-center gap-14 py-2 pr-14 sm:gap-20 sm:pr-20">
        {loop.map((p, i) => (
          <div key={`${p.id}-${i}`} role={i < base.length ? "listitem" : undefined} aria-hidden={i >= base.length || undefined} className="flex shrink-0 items-center gap-3 text-muted">
            {p.logo ? (
              <span className="relative block h-9 w-32 opacity-70 grayscale">
                <MediaImage media={p.logo} sizes="130px" className="!object-contain" />
              </span>
            ) : (
              <>
                {p.type === "AWARD" ? <Award className="size-5 text-accent" aria-hidden /> : <Newspaper className="size-5 text-accent" aria-hidden />}
                <span className="whitespace-nowrap font-heading text-[1.35rem] sm:text-[1.55rem]">{p.outlet}</span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export async function PressStripView({ section, headingLevel }: SectionProps) {
  const d = parseSectionData("PRESS_STRIP", section.data);
  const items = await getPress();
  if (items.length === 0) return null;

  if (d.mode === "logos") {
    return (
      <SectionShell section={section} className="border-y border-border py-10 md:py-12">
        <Container>
          {section.eyebrow && <p className="eyebrow mb-7 text-center !text-muted">{section.eyebrow}</p>}
          {section.heading && <h2 className="sr-only">{section.heading}</h2>}
          <Marquee items={items} />
        </Container>
      </SectionShell>
    );
  }

  return (
    <SectionShell section={section}>
      <Container>
        <SectionHeading section={section} headingLevel={headingLevel} />
        <Stagger className="divide-y divide-border border-y border-border" gap={0.07}>
          {items.map((p) => {
            const body = (
              <div className="grid gap-4 py-8 md:grid-cols-[11rem_1fr_auto] md:items-start md:gap-10">
                <div>
                  <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-accent">{TYPE_LABEL[p.type]}</p>
                  <p className="mt-1 text-sm text-muted">{formatDate(p.date)}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.1em] text-muted">{p.outlet}</p>
                  <h3 className="mt-1 text-[1.6rem] leading-snug sm:text-[1.9rem]">{p.title}</h3>
                  {p.quote && <p className="mt-3 max-w-2xl text-[1.02rem] italic leading-relaxed text-text-soft">“{p.quote}”</p>}
                </div>
                {p.url && <ArrowUpRight className="hidden size-6 text-muted transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent md:block" aria-hidden />}
              </div>
            );
            return (
              <StaggerItem key={p.id} y={16}>
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="group block">
                    {body}
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : (
                  body
                )}
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </SectionShell>
  );
}
