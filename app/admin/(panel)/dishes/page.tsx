import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { mediaSelect, toMediaView } from "@/lib/media";
import { PageHeader } from "@/components/admin/PageHeader";
import { AppearsOn } from "@/components/admin/AppearsOn";
import { DishManager } from "@/components/admin/DishManager";

export const metadata: Metadata = { title: "Menus & Dishes" };

export default async function DishesPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const [dishes, categories] = await Promise.all([
    prisma.dish.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }], include: { media: { select: mediaSelect } } }),
    prisma.dishCategory.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { dishes: true } } } }),
  ]);
  return (
    <>
      <PageHeader title="Menus & Dishes" description="Add the dishes you cook, group them into menu sections, and choose which ones to show off." />
      <AppearsOn>Shown on the Menus page, and your signature dishes appear in the Signature dishes section on the Home page.</AppearsOn>
      <DishManager
        initialEditId={edit ?? null}
        categories={categories.map((c) => ({ id: c.id, name: c.name, description: c.description ?? "", isVisible: c.isVisible, dishCount: c._count.dishes }))}
        dishes={dishes.map((d) => ({
          id: d.id,
          name: d.name,
          slug: d.slug,
          description: d.description,
          story: d.story ?? "",
          categoryId: d.categoryId,
          dietary: d.dietary,
          isSignature: d.isSignature,
          isFeatured: d.isFeatured,
          isVisible: d.isVisible,
          media: toMediaView(d.media),
        }))}
      />
    </>
  );
}
