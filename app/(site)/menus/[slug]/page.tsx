import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/sections/shared";
import { Reveal } from "@/components/site/motion";
import { DishCard } from "@/components/site/DishCard";
import { MediaImage } from "@/components/ui/MediaImage";
import { Markdown } from "@/lib/markdown";
import { getDishBySlug, getDishes, getSite } from "@/lib/data";
import { absoluteUrl } from "@/lib/seo";

export async function generateStaticParams() {
  const dishes = await getDishes();
  // Next needs at least one entry; an empty menu simply 404s on this placeholder.
  return dishes.length ? dishes.map((d) => ({ slug: d.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [dish, site] = await Promise.all([getDishBySlug(slug), getSite()]);
  if (!dish) return { title: "Dish not found", robots: { index: false } };
  const title = site?.siteName ? `${dish.name} — ${site.siteName}` : dish.name;
  const image = dish.media ? [{ url: absoluteUrl(dish.media.url), alt: dish.media.alt || dish.name }] : undefined;
  return {
    title,
    description: dish.description,
    alternates: { canonical: absoluteUrl(`/menus/${dish.slug}`) },
    openGraph: { type: "article", title, description: dish.description, images: image },
  };
}

export default async function DishPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dish = await getDishBySlug(slug);
  if (!dish) notFound();
  const all = await getDishes();
  const related = all.filter((d) => d.id !== dish.id && d.category?.id === dish.category?.id).slice(0, 3);
  const more = related.length ? related : all.filter((d) => d.id !== dish.id).slice(0, 3);

  return (
    <article className="pb-24 pt-8 md:pt-12">
      <Container>
        <Link href="/menus" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="size-4" aria-hidden /> All menus
        </Link>
        <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-16">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-theme-lg bg-border">
              {dish.media && <MediaImage media={dish.media} priority sizes="(max-width: 768px) 100vw, 560px" />}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col justify-center">
            {dish.category && <p className="eyebrow">{dish.category.name}</p>}
            <h1 className="mt-2 text-4xl md:text-5xl">{dish.name}</h1>
            <div className="rule-accent mt-5" />
            <p className="mt-6 text-lg leading-relaxed text-muted">{dish.description}</p>
            {dish.dietary.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Dietary notes">
                {dish.dietary.map((d) => (
                  <li key={d} className="rounded-full border border-border px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                    {d}
                  </li>
                ))}
              </ul>
            )}
            {dish.story && <Markdown source={dish.story} className="prose-site mt-8" />}
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/contact" className="btn btn-primary">
                Ask about this dish
              </Link>
              <Link href="/menus" className="btn btn-secondary">
                See the full menu
              </Link>
            </div>
          </Reveal>
        </div>
      </Container>

      {more.length > 0 && (
        <Container className="mt-24">
          <h2 className="text-2xl md:text-3xl">You might also like</h2>
          <div className="rule-accent mt-5" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((d) => (
              <DishCard key={d.id} dish={d} sizes="(max-width: 640px) 100vw, 360px" />
            ))}
          </div>
        </Container>
      )}
    </article>
  );
}
