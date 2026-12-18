import { z } from "zod";

export const galleryItemSchema = z.object({
  id: z.string().optional(),
  mediaId: z.string().min(1, "Please choose a photo or video."),
  title: z
    .string()
    .trim()
    .max(120, "Please keep this under 120 characters.")
    .nullish()
    .transform((v) => v || null),
  categoryId: z
    .string()
    .nullish()
    .transform((v) => v || null),
  isFeatured: z.boolean().default(false),
  isVisible: z.boolean().default(true),
});
export type GalleryItemInput = z.input<typeof galleryItemSchema>;

export const createGalleryItemsSchema = z.object({
  mediaIds: z.array(z.string().min(1)).min(1, "Please choose at least one file.").max(100, "Please add up to 100 files at a time."),
  categoryId: z
    .string()
    .nullish()
    .transform((v) => v || null),
});

export const bulkUpdateGallerySchema = z
  .object({
    ids: z.array(z.string().min(1)).min(1, "Please choose at least one item.").max(500),
    /** Leave out to keep as is. `null` = no category. */
    categoryId: z.string().min(1).nullable().optional(),
    isVisible: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
  })
  .refine((v) => v.categoryId !== undefined || v.isVisible !== undefined || v.isFeatured !== undefined, { message: "Nothing to change." });
export type BulkUpdateGalleryInput = z.input<typeof bulkUpdateGallerySchema>;

export const bulkDeleteGallerySchema = z.object({ ids: z.array(z.string().min(1)).min(1, "Please choose at least one item.").max(500) });

export const galleryCategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Please give the category a name.").max(60, "Please keep this under 60 characters."),
  isVisible: z.boolean().default(true),
});
export type GalleryCategoryInput = z.input<typeof galleryCategorySchema>;
