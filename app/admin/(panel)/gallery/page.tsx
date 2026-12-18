import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { mediaSelect, toMediaView } from "@/lib/media";
import { PageHeader } from "@/components/admin/PageHeader";
import { GalleryManager } from "@/components/admin/gallery/GalleryManager";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryPage() {
  const [items, categories] = await Promise.all([
    prisma.galleryItem.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      select: { id: true, title: true, categoryId: true, isFeatured: true, isVisible: true, media: { select: mediaSelect } },
    }),
    prisma.galleryCategory.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true, isVisible: true, _count: { select: { items: true } } } }),
  ]);
  return (
    <>
      <PageHeader title="Gallery" description="The photos and videos on your Gallery page. Drag to change the order, star your favourites, and sort them into categories." />
      <GalleryManager
        items={items.map((i) => ({ id: i.id, title: i.title, categoryId: i.categoryId, isFeatured: i.isFeatured, isVisible: i.isVisible, media: toMediaView(i.media)! }))}
        categories={categories.map((c) => ({ id: c.id, name: c.name, isVisible: c.isVisible, count: c._count.items }))}
      />
    </>
  );
}
