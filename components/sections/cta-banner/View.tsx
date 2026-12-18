import { MediaImage } from "@/components/ui/MediaImage";
import { Reveal } from "@/components/site/motion";
import { Container, SectionButtons, SectionHeading, SectionShell, type SectionProps } from "@/components/sections/shared";

export function CtaBannerView({ section, headingLevel }: SectionProps) {
  const media = section.background === "MEDIA" ? section.media : null;
  const dark = section.background === "PRIMARY" || section.background === "MEDIA";
  return (
    <SectionShell section={section} className={media ? "isolate overflow-hidden py-28 md:py-40" : "py-20 md:py-28"}>
      {media && (
        <>
          <div className="absolute inset-0 -z-20">
            <MediaImage media={media} sizes="100vw" quality={70} />
          </div>
          <div className="absolute inset-0 -z-10 bg-[#0e0b08]/60" aria-hidden />
        </>
      )}
      <Container narrow className="text-center">
        <SectionHeading section={section} headingLevel={headingLevel} align="center" light={dark} className="!mb-9" />
        <Reveal delay={0.1}>
          <SectionButtons section={section} variant={dark ? "onDark" : "default"} className="justify-center" />
        </Reveal>
      </Container>
    </SectionShell>
  );
}
