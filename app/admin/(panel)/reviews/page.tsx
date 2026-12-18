import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { mediaSelect, toMediaView } from "@/lib/media";
import { PageHeader } from "@/components/admin/PageHeader";
import { AppearsOn } from "@/components/admin/AppearsOn";
import { ReviewManager } from "@/components/admin/ReviewManager";

export const metadata: Metadata = { title: "Reviews" };

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const reviews = await prisma.testimonial.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }], include: { avatar: { select: mediaSelect } } });
  return (
    <>
      <PageHeader title="Reviews" description="Kind words from guests and clients. Add them here, choose the star rating, and drag to put your best ones first." />
      <AppearsOn>Shown in the Guest reviews section on the Home and Press pages.</AppearsOn>
      <ReviewManager
        initialEditId={edit ?? null}
        items={reviews.map((r) => ({
          id: r.id,
          quote: r.quote,
          author: r.author,
          role: r.role ?? "",
          rating: r.rating,
          isFeatured: r.isFeatured,
          isVisible: r.isVisible,
          avatar: toMediaView(r.avatar),
        }))}
      />
    </>
  );
}
