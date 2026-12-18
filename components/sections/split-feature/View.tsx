import { MediaImage } from "@/components/ui/MediaImage";
import { Video } from "@/components/site/Video";
import { Reveal } from "@/components/site/motion";
import { Container, SectionButtons, SectionHeading, SectionShell, onPrimary, type SectionProps } from "@/components/sections/shared";
import { cn } from "@/lib/cn";

export function SplitFeatureView({ section, headingLevel }: SectionProps) {
  const left = (section.layout ?? "image-right") === "image-left";
  const media = section.media;
  const light = onPrimary(section);
  const paragraphs = (section.body ?? "").split(/\n{2,}/).filter(Boolean);
  return (
    <SectionShell section={section}>
      <Container>
        <div className={cn("grid items-center gap-12 lg:gap-20", media && "lg:grid-cols-2")}>
          {media && (
            <Reveal className={cn(left ? "lg:order-1" : "lg:order-2")} y={40}>
              <div className="group relative aspect-[5/6] overflow-hidden rounded-theme-lg bg-border sm:aspect-[4/5]">
                {media.kind === "VIDEO" ? (
                  <Video media={media} toggle />
                ) : (
                  <MediaImage media={media} sizes="(max-width: 1024px) 92vw, 46vw" className="transition-transform duration-[1.4s] ease-out group-hover:scale-105" />
                )}
              </div>
            </Reveal>
          )}
          <div className={cn(left ? "lg:order-2" : "lg:order-1")}>
            <SectionHeading section={section} headingLevel={headingLevel} className="!mb-8" />
            <div className={cn("space-y-5 text-[1.075rem] leading-[1.8]", light ? "text-on-primary/85" : "text-text-soft")}>
              {paragraphs.map((p, i) => (
                <Reveal key={i} delay={0.05 * i}>
                  <p>{p}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.2}>
              <SectionButtons section={section} variant={light ? "onDark" : "default"} className="mt-9" />
            </Reveal>
          </div>
        </div>
      </Container>
    </SectionShell>
  );
}
