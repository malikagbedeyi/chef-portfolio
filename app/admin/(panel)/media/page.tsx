import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { mediaSelect, toMediaView } from "@/lib/media";
import { cloudinaryConfigured } from "@/lib/storage";
import { PageHeader } from "@/components/admin/PageHeader";
import { MediaLibrary } from "@/components/admin/media/MediaLibrary";
import type { LibraryItem } from "@/components/ui/MediaPicker";

export const metadata: Metadata = { title: "Media Library" };

const select = { ...mediaSelect, tags: true, bytes: true, createdAt: true } as const;

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
  const [rows, total, tagRows, openRow] = await Promise.all([
    prisma.media.findMany({ orderBy: { createdAt: "desc" }, take: 48, select }),
    prisma.media.count(),
    prisma.media.findMany({ where: { tags: { isEmpty: false } }, select: { tags: true } }),
    open ? prisma.media.findUnique({ where: { id: open }, select }) : null,
  ]);
  const toItem = (r: (typeof rows)[number]): LibraryItem => ({ ...toMediaView(r)!, tags: r.tags, bytes: r.bytes, createdAt: r.createdAt.toISOString() });
  const items = rows.map(toItem);
  // A file opened from a link (e.g. "add a description") may not be on the first page.
  if (openRow && !items.some((i) => i.id === openRow.id)) items.push(toItem(openRow));
  const tags = [...new Set(tagRows.flatMap((r) => r.tags))].sort();

  return (
    <>
      <PageHeader title="Media Library" description="All your photos and videos in one place. Add a description to each one, and choose the part of the picture that should always stay in view." />
      <MediaLibrary initialItems={items} initialTotal={total} tags={tags} localMode={!cloudinaryConfigured()} initialOpenId={openRow ? openRow.id : null} />
    </>
  );
}
