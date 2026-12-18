import { MediaImage } from "@/components/ui/MediaImage";
import { Reveal } from "@/components/site/motion";
import { Container, SectionButtons, SectionHeading, SectionShell, onPrimary, type SectionProps } from "@/components/sections/shared";
import { cn } from "@/lib/cn";

export function IntroView({ section, headingLevel }: SectionProps) {
  const right = (section.layout ?? "image-right") === "image-right";
  const media = section.media;
  const paragraphs = (section.body ?? "").split(/\n{2,}/).filter(Boolean);
  return (
    <SectionShell section={section}>
      <Container>
        <div className={cn("grid items-center gap-12 lg:gap-20", media ? "lg:grid-cols-[1.05fr_0.95fr]" : "max-w-3xl")}>
          <div className={cn(right ? "lg:order-1" : "lg:order-2")}>
            <SectionHeading section={section} headingLevel={headingLevel} className="!mb-8" />
            <div className={cn("space-y-5 text-[1.075rem] leading-[1.8]", onPrimary(section) ? "text-on-primary/85" : "text-text-soft")}>
              {paragraphs.map((p, i) => (
                <Reveal key={i} delay={0.05 * i}>
                  <p>{p}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.2}>
              <SectionButtons section={section} className="mt-9" />
            </Reveal>
          </div>
          {media && (
            <Reveal className={cn(right ? "lg:order-2" : "lg:order-1")} y={40}>
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="absolute -inset-3 translate-y-4 rounded-theme-lg sm:translate-x-4 border border-accent/60" aria-hidden />
                <div className="group relative aspect-[4/5] overflow-hidden rounded-theme-lg bg-border">
                  <MediaImage media={media} sizes="(max-width: 1024px) 90vw, 42vw" className="transition-transform duration-[1.4s] ease-out group-hover:scale-105" />
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </Container>
    </SectionShell>
  );
}
