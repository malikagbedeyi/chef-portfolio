import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Clock, Users, Wallet } from "lucide-react";
import { Container } from "@/components/sections/shared";
import { Reveal } from "@/components/site/motion";
import { MediaImage } from "@/components/ui/MediaImage";
import { Markdown } from "@/lib/markdown";
import { getServiceBySlug, getServices, getSite } from "@/lib/data";
import { absoluteUrl } from "@/lib/seo";

export async function generateStaticParams() {
  const services = await getServices();
  return services.length ? services.map((s) => ({ slug: s.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [service, site] = await Promise.all([getServiceBySlug(slug), getSite()]);
  if (!service) return { title: "Experience not found", robots: { index: false } };
  const title = site?.siteName ? `${service.title} — ${site.siteName}` : service.title;
  const image = service.media ? [{ url: absoluteUrl(service.media.url), alt: service.media.alt || service.title }] : undefined;
  return {
    title,
    description: service.summary,
    alternates: { canonical: absoluteUrl(`/experiences/${service.slug}`) },
    openGraph: { type: "article", title, description: service.summary, images: image },
  };
}

export default async function ExperiencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();
  const others = (await getServices()).filter((s) => s.id !== service.id);

  const facts = [
    service.duration && { icon: Clock, label: "Duration", value: service.duration },
    service.guests && { icon: Users, label: "Guests", value: service.guests },
    service.priceLabel && { icon: Wallet, label: "Price", value: service.priceLabel },
  ].filter(Boolean) as { icon: typeof Clock; label: string; value: string }[];

  return (
    <article className="pb-24 pt-8 md:pt-12">
      <Container>
        <Link href="/experiences" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="size-4" aria-hidden /> All experiences
        </Link>
        <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-16">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-theme-lg bg-border md:aspect-[4/5]">
              {service.media && <MediaImage media={service.media} priority sizes="(max-width: 768px) 100vw, 560px" />}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col justify-center">
            <p className="eyebrow">Experience</p>
            <h1 className="mt-2 text-4xl md:text-5xl">{service.title}</h1>
            <div className="rule-accent mt-5" />
            <p className="mt-6 text-lg leading-relaxed text-muted">{service.summary}</p>
            {facts.length > 0 && (
              <dl className="mt-8 grid gap-4 sm:grid-cols-3">
                {facts.map((f) => (
                  <div key={f.label} className="rounded-theme border border-border p-4">
                    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                      <f.icon className="size-4" aria-hidden /> {f.label}
                    </dt>
                    <dd className="mt-1.5 font-semibold">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href={`/contact?service=${encodeURIComponent(service.slug)}`} className="btn btn-primary">
                {service.ctaLabel || "Enquire about this"}
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-12 md:grid-cols-[1.4fr_1fr] md:gap-16">
          <Markdown source={service.description} className="prose-site" />
          {service.includes.length > 0 && (
            <aside className="h-fit rounded-theme-lg bg-surface p-7">
              <h2 className="text-xl">What&rsquo;s included</h2>
              <ul className="mt-5 space-y-3">
                {service.includes.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check className="mt-1 size-4 shrink-0 text-accent" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </Container>

      {others.length > 0 && (
        <Container className="mt-24">
          <h2 className="text-2xl md:text-3xl">Other ways to work together</h2>
          <div className="rule-accent mt-5" />
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.slice(0, 3).map((s) => (
              <li key={s.id}>
                <Link href={`/experiences/${s.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-theme-lg bg-border">
                    {s.media && <MediaImage media={s.media} sizes="(max-width: 640px) 100vw, 360px" className="transition-transform duration-[1.2s] group-hover:scale-105" />}
                  </div>
                  <h3 className="mt-4 text-xl">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted">{s.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      )}
    </article>
  );
}
