import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { mediaSelect, toMediaView } from "@/lib/media";
import { PageHeader } from "@/components/admin/PageHeader";
import { AppearsOn } from "@/components/admin/AppearsOn";
import { JourneyManager } from "@/components/admin/JourneyManager";

export const metadata: Metadata = { title: "Journey" };

export default async function JourneyPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const steps = await prisma.timelineEntry.findMany({ orderBy: { order: "asc" }, include: { media: { select: mediaSelect } } });
  return (
    <>
      <PageHeader title="Journey" description="The story of your career, step by step. Drag to put the steps in the order you want guests to read them." />
      <AppearsOn>Shown as a timeline on the About page.</AppearsOn>
      <JourneyManager
        initialEditId={edit ?? null}
        items={steps.map((s) => ({
          id: s.id,
          year: s.year,
          title: s.title,
          place: s.place ?? "",
          description: s.description,
          isVisible: s.isVisible,
          media: toMediaView(s.media),
        }))}
      />
    </>
  );
}
