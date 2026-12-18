import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { AppearsOn } from "@/components/admin/AppearsOn";
import { StatManager } from "@/components/admin/StatManager";

export const metadata: Metadata = { title: "Numbers" };

export default async function NumbersPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const stats = await prisma.stat.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader title="Numbers" description="Big, proud figures like “14 years in kitchens” or “600+ events”. Keep them short and true." />
      <AppearsOn>Shown as a row of big numbers in the Numbers section on the Home and About pages.</AppearsOn>
      <StatManager initialEditId={edit ?? null} items={stats.map((s) => ({ id: s.id, value: s.value, label: s.label, isVisible: s.isVisible }))} />
    </>
  );
}
