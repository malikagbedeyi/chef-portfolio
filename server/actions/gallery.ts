"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import {
  bulkDeleteGallerySchema,
  bulkUpdateGallerySchema,
  createGalleryItemsSchema,
  galleryCategorySchema,
  galleryItemSchema,
} from "@/lib/validators/gallery";
import { adminAction, UserError } from "@/server/actions/_helpers";
import { nextOrder } from "@/server/collections";
import { slugify } from "@/lib/slugify";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

async function assertCategory(categoryId: string | null | undefined) {
  if (!categoryId) return;
  const found = await prisma.galleryCategory.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!found) throw new UserError("That category no longer exists. Please refresh the page.");
}

/** Save the details of one gallery item (title, category, featured, visible, which picture). */
export const saveGalleryItem = adminAction(galleryItemSchema, async (input) => {
  const { id, ...data } = input;
  const media = await prisma.media.findUnique({ where: { id: data.mediaId }, select: { id: true } });
  if (!media) throw new UserError("That file is no longer in your library. Please choose another.");
  await assertCategory(data.categoryId);
  const label = data.title ? `“${data.title}”` : "a gallery item";
  if (id) {
    await prisma.galleryItem.update({ where: { id }, data });
    return {
      message: "Saved.",
      tags: [TAGS.gallery],
      data: { id },
      audit: { action: "updated", entity: "GalleryItem", entityId: id, summary: `Edited ${label} in the gallery` },
    };
  }
  const created = await prisma.galleryItem.create({ data: { ...data, order: await nextOrder("galleryItem") } });
  return {
    message: "Added to your gallery.",
    tags: [TAGS.gallery],
    data: { id: created.id },
    audit: { action: "created", entity: "GalleryItem", entityId: created.id, summary: `Added ${label} to the gallery` },
  };
});

/** One gallery item per library file, added at the end (used by bulk upload and "Add from library"). */
export const createGalleryItems = adminAction(createGalleryItemsSchema, async ({ mediaIds, categoryId }) => {
  await assertCategory(categoryId);
  const unique = [...new Set(mediaIds)];
  const found = await prisma.media.findMany({ where: { id: { in: unique } }, select: { id: true } });
  const known = new Set(found.map((m) => m.id));
  const ids = unique.filter((id) => known.has(id));
  if (ids.length === 0) throw new UserError("Those files are no longer in your library. Please try again.");
  const start = await nextOrder("galleryItem");
  await prisma.$transaction(
    ids.map((mediaId, i) => prisma.galleryItem.create({ data: { mediaId, categoryId, order: start + i, isVisible: true } })),
  );
  return {
    message: ids.length === 1 ? "Added to your gallery." : `${ids.length} items added to your gallery.`,
    tags: [TAGS.gallery],
    data: { count: ids.length },
    audit: { action: "created", entity: "GalleryItem", summary: `Added ${plural(ids.length, "item", "items")} to the gallery` },
  };
});

/** Change the same thing on many gallery items at once (one transaction). */
export const bulkUpdateGalleryItems = adminAction(bulkUpdateGallerySchema, async ({ ids, categoryId, isVisible, isFeatured }) => {
  if (categoryId) await assertCategory(categoryId);
  const data = {
    ...(categoryId !== undefined ? { categoryId } : {}),
    ...(isVisible !== undefined ? { isVisible } : {}),
    ...(isFeatured !== undefined ? { isFeatured } : {}),
  };
  const [result] = await prisma.$transaction([prisma.galleryItem.updateMany({ where: { id: { in: ids } }, data })]);
  if (result.count === 0) throw new UserError("Those items no longer exist. Please refresh the page.");

  const n = result.count;
  const what = plural(n, "item", "items");
  let message = "Saved.";
  let summary = `Updated ${what} in the gallery`;
  if (categoryId !== undefined) {
    const name = categoryId ? (await prisma.galleryCategory.findUnique({ where: { id: categoryId }, select: { name: true } }))?.name : null;
    message = name ? `Moved ${what} to “${name}”.` : `${what} no longer in a category.`;
    summary = name ? `Moved ${what} to the gallery category “${name}”` : `Removed ${what} from their gallery category`;
  } else if (isVisible !== undefined) {
    message = isVisible ? (n === 1 ? "Now showing on your website." : `Showing ${what} on your website.`) : n === 1 ? "Now hidden from your website." : `Hid ${what} from your website.`;
    summary = `${isVisible ? "Showed" : "Hid"} ${what} in the gallery`;
  } else if (isFeatured !== undefined) {
    message = isFeatured ? (n === 1 ? "Marked as featured." : `Marked ${what} as featured.`) : n === 1 ? "No longer featured." : `${what} no longer featured.`;
    summary = `${isFeatured ? "Featured" : "Un-featured"} ${what} in the gallery`;
  }
  return { message, tags: [TAGS.gallery], data: { count: n }, audit: { action: "updated", entity: "GalleryItem", summary } };
});

/** Remove items from the gallery. The files stay in the Media Library. */
export const bulkDeleteGalleryItems = adminAction(bulkDeleteGallerySchema, async ({ ids }) => {
  const [result] = await prisma.$transaction([prisma.galleryItem.deleteMany({ where: { id: { in: ids } } })]);
  if (result.count === 0) throw new UserError("Those items no longer exist. Please refresh the page.");
  const what = plural(result.count, "item", "items");
  return {
    message: `${what} removed from your gallery.`,
    tags: [TAGS.gallery],
    data: { count: result.count },
    audit: { action: "deleted", entity: "GalleryItem", summary: `Removed ${what} from the gallery` },
  };
});

async function uniqueCategorySlug(base: string): Promise<string> {
  let slug = base;
  let n = 2;
  while (await prisma.galleryCategory.findUnique({ where: { slug }, select: { id: true } })) slug = `${base}-${n++}`;
  return slug;
}

/** Create or rename a gallery category. The web address is made from the name once, when the category is created. */
export const saveGalleryCategory = adminAction(galleryCategorySchema, async ({ id, name, isVisible }) => {
  const clash = await prisma.galleryCategory.findFirst({
    where: { name: { equals: name, mode: "insensitive" }, ...(id ? { NOT: { id } } : {}) },
    select: { id: true },
  });
  if (clash) throw new UserError("You already have a category with that name.", { name: "You already have a category with that name." });
  if (id) {
    await prisma.galleryCategory.update({ where: { id }, data: { name, isVisible } });
    return {
      message: "Category saved.",
      tags: [TAGS.gallery],
      data: { id },
      audit: { action: "updated", entity: "GalleryCategory", entityId: id, summary: `Edited the gallery category “${name}”` },
    };
  }
  const created = await prisma.galleryCategory.create({
    data: { name, isVisible, slug: await uniqueCategorySlug(slugify(name)), order: await nextOrder("galleryCategory") },
  });
  return {
    message: "Category added.",
    tags: [TAGS.gallery],
    data: { id: created.id },
    audit: { action: "created", entity: "GalleryCategory", entityId: created.id, summary: `Added the gallery category “${name}”` },
  };
});
