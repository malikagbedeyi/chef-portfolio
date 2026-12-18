import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { mediaSelect, toMediaView } from "@/lib/media";
import { PageHeader } from "@/components/admin/PageHeader";
import { AppearsOn } from "@/components/admin/AppearsOn";
import { ServiceManager } from "@/components/admin/ServiceManager";

export const metadata: Metadata = { title: "Experiences" };

export default async function ExperiencesPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const services = await prisma.service.findMany({ orderBy: [{ order: "asc" }, { title: "asc" }], include: { media: { select: mediaSelect } } });
  return (
    <>
      <PageHeader title="Experiences" description="The ways guests can book you: private dinners, tastings, classes and more. Each one has its own page with price and details." />
      <AppearsOn>Shown on the Experiences page. Ones marked “Feature on the Home page” also appear in the Experiences section on Home.</AppearsOn>
      <ServiceManager
        initialEditId={edit ?? null}
        items={services.map((s) => ({
          id: s.id,
          title: s.title,
          slug: s.slug,
          summary: s.summary,
          description: s.description,
          priceLabel: s.priceLabel ?? "",
          duration: s.duration ?? "",
          guests: s.guests ?? "",
          includes: s.includes,
          ctaLabel: s.ctaLabel ?? "",
          isFeatured: s.isFeatured,
          isVisible: s.isVisible,
          media: toMediaView(s.media),
        }))}
      />
    </>
  );
}
