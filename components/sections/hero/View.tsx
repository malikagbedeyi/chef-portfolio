import { ChevronDown } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import { Video } from "@/components/site/Video";
import { Reveal } from "@/components/site/motion";
import { SectionButtons, type SectionProps } from "@/components/sections/shared";
import { parseSectionData } from "@/lib/sections";
import { cn } from "@/lib/cn";

const HEIGHT = {
  full: "min-h-[100svh] pb-20 pt-32",
  medium: "min-h-[64svh] pb-16 pt-36 md:min-h-[70svh]",
  small: "pb-10 pt-36 md:pb-14 md:pt-44",
} as const;

export function HeroView({ section, headingLevel }: SectionProps) {
  const d = parseSectionData("HERO", section.data);
  const media = section.media;
  const hasMedia = !!media;
  const dark = hasMedia || section.background === "PRIMARY";
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const center = d.textAlign === "center";

  return (
    <section
      id={section.anchorId || undefined}
      data-section="hero"
      data-hero-media={hasMedia ? "" : undefined}
      className={cn(
        "relative isolate flex flex-col justify-end overflow-hidden",
        HEIGHT[d.height],
        dark ? "bg-primary text-white" : section.background === "SURFACE" ? "bg-surface text-text" : "bg-background text-text",
        d.height === "small" && !hasMedia && "border-b border-border",
      )}
    >
      {media && (
        <div className="absolute inset-0 -z-20 overflow-hidden">
          {media.kind === "VIDEO" ? (
            <Video media={media} priority />
          ) : (
            <div className="absolute inset-0 animate-kenburns">
              <MediaImage media={media} priority sizes="100vw" quality={70} />
            </div>
          )}
        </div>
      )}
      {hasMedia && (
        <>
          <div className="absolute inset-0 -z-10" style={{ background: `rgba(14, 11, 8, ${d.overlayOpacity})` }} aria-hidden />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-black/45 to-transparent" aria-hidden />
          <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/35 to-transparent" aria-hidden />
        </>
      )}
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className={cn("max-w-3xl", center && "mx-auto text-center")}>
          {section.eyebrow && (
            <Reveal y={16}>
              <p className={cn("eyebrow", dark && "!text-white/80")}>{section.eyebrow}</p>
            </Reveal>
          )}
          {section.heading && (
            <Reveal delay={0.08} y={36}>
              <Heading className={cn("mt-4 leading-[1.02] tracking-tight", d.height === "full" ? "text-[2.9rem] sm:text-6xl lg:text-[5.4rem]" : "text-[2.4rem] sm:text-5xl lg:text-[4rem]")}>
                {section.heading}
              </Heading>
            </Reveal>
          )}
          {section.subheading && (
            <Reveal delay={0.16}>
              <p className={cn("mt-6 max-w-xl text-lg leading-relaxed sm:text-xl", dark ? "text-white/85" : "text-muted", center && "mx-auto")}>{section.subheading}</p>
            </Reveal>
          )}
          <Reveal delay={0.24}>
            <SectionButtons section={section} variant={dark ? "onDark" : "default"} className={cn("mt-9", center && "justify-center")} />
          </Reveal>
        </div>
      </div>
      {d.showScrollHint && d.height === "full" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center text-white/80" aria-hidden>
          <ChevronDown className="animate-scroll-hint size-7" />
        </div>
      )}
    </section>
  );
}
