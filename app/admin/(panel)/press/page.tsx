import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { mediaSelect, toMediaView } from "@/lib/media";
import { PageHeader } from "@/components/admin/PageHeader";
import { AppearsOn } from "@/components/admin/AppearsOn";
import { PressManager } from "@/components/admin/PressManager";

export const metadata: Metadata = { title: "Press & Awards" };

export default async function PressPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const items = await prisma.pressItem.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }], include: { logo: { select: mediaSelect } } });
  return (
    <>
      <PageHeader title="Press & Awards" description="Articles, features and awards that mention you. Add a logo and a link so guests can see the proof for themselves." />
      <AppearsOn>Shown on the Press page, and the logos appear in the logo strip on the Home and Press pages.</AppearsOn>
      <PressManager
        initialEditId={edit ?? null}
        items={items.map((p) => ({
          id: p.id,
          type: p.type,
          outlet: p.outlet,
          title: p.title,
          quote: p.quote ?? "",
          url: p.url ?? "",
          date: p.date ? p.date.toISOString().slice(0, 10) : "",
          isVisible: p.isVisible,
          logo: toMediaView(p.logo),
        }))}
      />
    </>
  );
}
