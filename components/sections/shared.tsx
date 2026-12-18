import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/motion";
import { isExternalHref } from "@/lib/site-links";
import type { PageSection } from "@/lib/data";
import { cn } from "@/lib/cn";

export type SectionProps = {
  section: PageSection;
  /** 1 when this section carries the page's main heading (the opening banner, or the first section if there is none) */
  headingLevel: 1 | 2;
};

export function Container({ children, className, narrow }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={cn("mx-auto w-full px-5 sm:px-8", narrow ? "max-w-3xl" : "max-w-7xl", className)}>{children}</div>;
}

const BG: Record<string, string> = {
  DEFAULT: "bg-background text-text",
  SURFACE: "bg-surface text-text",
  PRIMARY: "bg-primary text-on-primary",
  MEDIA: "bg-primary text-on-primary",
};

/** Wrapper every section uses: anchor id, background colour from the dashboard, vertical rhythm. */
export function SectionShell({
  section,
  children,
  className,
  padded = true,
}: {
  section: PageSection;
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section
      id={section.anchorId || undefined}
      data-section={section.type.toLowerCase()}
      className={cn("relative scroll-mt-24", BG[section.background] ?? BG.DEFAULT, padded && "py-20 md:py-28", className)}
    >
      {children}
    </section>
  );
}

export function onPrimary(section: PageSection): boolean {
  return section.background === "PRIMARY" || section.background === "MEDIA";
}

/** Eyebrow + big serif heading + sub-heading, all editable from the dashboard. */
export function SectionHeading({
  section,
  headingLevel = 2,
  align = "left",
  className,
  light,
}: {
  section: Pick<PageSection, "eyebrow" | "heading" | "subheading" | "background">;
  headingLevel?: 1 | 2;
  align?: "left" | "center";
  className?: string;
  light?: boolean;
}) {
  if (!section.eyebrow && !section.heading && !section.subheading) return null;
  const Tag = headingLevel === 1 ? "h1" : "h2";
  const isLight = light ?? (section.background === "PRIMARY" || section.background === "MEDIA");
  return (
    <div className={cn("mb-12 max-w-2xl md:mb-16", align === "center" && "mx-auto text-center", className)}>
      {section.eyebrow && (
        <Reveal>
          <p className={cn("eyebrow", isLight && "!text-on-primary/70")}>{section.eyebrow}</p>
        </Reveal>
      )}
      {section.heading && (
        <Reveal delay={0.06}>
          <Tag className="mt-3 text-[2.15rem] sm:text-5xl lg:text-[3.4rem]">{section.heading}</Tag>
        </Reveal>
      )}
      {section.heading && (
        <Reveal delay={0.1}>
          <div className={cn("rule-accent mt-6", align === "center" && "mx-auto")} />
        </Reveal>
      )}
      {section.subheading && (
        <Reveal delay={0.14}>
          <p className={cn("mt-5 text-lg leading-relaxed", isLight ? "text-on-primary/80" : "text-muted")}>{section.subheading}</p>
        </Reveal>
      )}
    </div>
  );
}

/** Link that works for site pages (client navigation) and for web addresses / email / phone. */
export function SmartLink({ href, children, className, ...rest }: { href: string; children: ReactNode; className?: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  if (isExternalHref(href)) {
    const web = /^(https?:)?\/\//.test(href);
    return (
      <a href={href} className={className} {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

/** The one or two buttons a section can have. */
export function SectionButtons({
  section,
  variant = "default",
  className,
}: {
  section: Pick<PageSection, "ctaLabel" | "ctaHref" | "cta2Label" | "cta2Href">;
  variant?: "default" | "onDark";
  className?: string;
}) {
  const first = section.ctaLabel && section.ctaHref;
  const second = section.cta2Label && section.cta2Href;
  if (!first && !second) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {first && (
        <SmartLink href={section.ctaHref!} className={cn("btn btn-lg", variant === "onDark" ? "btn-light" : "btn-primary")}>
          {section.ctaLabel}
        </SmartLink>
      )}
      {second && (
        <SmartLink href={section.cta2Href!} className={cn("btn btn-lg", variant === "onDark" ? "btn-outline-light" : "btn-secondary")}>
          {section.cta2Label}
        </SmartLink>
      )}
    </div>
  );
}

export function TextLink({ href, children, light }: { href: string; children: ReactNode; light?: boolean }) {
  return (
    <SmartLink href={href} className={cn("group inline-flex items-center gap-2 text-[0.95rem] font-semibold", light ? "text-on-primary" : "text-primary")}>
      <span className="link-underline">{children}</span>
      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
    </SmartLink>
  );
}
