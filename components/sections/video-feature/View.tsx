import { MediaImage } from "@/components/ui/MediaImage";
import { Video } from "@/components/site/Video";
import { Reveal } from "@/components/site/motion";
import { SectionButtons, type SectionProps } from "@/components/sections/shared";
import { parseSectionData } from "@/lib/sections";

export function VideoFeatureView({ section, headingLevel }: SectionProps) {
  const d = parseSectionData("VIDEO_FEATURE", section.data);
  const media = section.media;
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section id={section.anchorId || undefined} data-section="video_feature" className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-primary text-white">
      {media && (
        <div className="absolute inset-0 -z-20">
          {media.kind === "VIDEO" ? (
            <Video media={media} autoPlay={d.autoplay} controls={d.showControls} toggle={!d.showControls} />
          ) : (
            <MediaImage media={media} sizes="100vw" quality={70} />
          )}
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/20 to-black/25" aria-hidden />
      <div className="pointer-events-none mx-auto w-full max-w-7xl px-5 pb-16 pt-32 sm:px-8 md:pb-24">
        <div className="max-w-2xl [&_a]:pointer-events-auto">
          {section.eyebrow && <Reveal><p className="eyebrow !text-white/80">{section.eyebrow}</p></Reveal>}
          {section.heading && (
            <Reveal delay={0.08}>
              <Heading className="mt-4 text-[2.3rem] leading-[1.05] sm:text-5xl lg:text-6xl">{section.heading}</Heading>
            </Reveal>
          )}
          {section.subheading && <Reveal delay={0.14}><p className="mt-5 text-lg text-white/85">{section.subheading}</p></Reveal>}
          <Reveal delay={0.2}><SectionButtons section={section} variant="onDark" className="mt-8" /></Reveal>
        </div>
      </div>
    </section>
  );
}
