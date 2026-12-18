"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, UserError } from "@/server/actions/_helpers";
import { deleteMedia as deleteStored, finalizeUpload, getUploadTarget, type UploadTarget } from "@/lib/storage";
import { findMediaUsage, type MediaUse } from "@/lib/media-usage";
import { finalizeUploadSchema, mediaDetailsSchema, uploadRequestSchema } from "@/lib/validators/media";
import type { MediaView } from "@/lib/media";

/** Step 1 of an upload: where should the browser send the file? (checks type and size on the server too) */
export const requestUploadTarget = adminAction(uploadRequestSchema, async (input) => {
  let target: UploadTarget;
  try {
    target = getUploadTarget(input);
  } catch (e) {
    throw new UserError(e instanceof Error ? e.message : "That file can't be uploaded.");
  }
  return { message: "Ready.", data: target };
});

/** Step 2 (Cloudinary): save the library row once the browser has finished uploading. */
export const finishCloudinaryUpload = adminAction(finalizeUploadSchema, async (input) => {
  let media: MediaView;
  try {
    media = await finalizeUpload({ result: input.result, filename: input.filename, replaceId: input.replaceId });
  } catch (e) {
    throw new UserError(e instanceof Error ? e.message : "The file could not be saved.");
  }
  return {
    message: input.replaceId ? "File replaced everywhere it's used." : "Uploaded.",
    data: media,
    tags: input.replaceId ? [TAGS.media] : [],
    audit: {
      action: input.replaceId ? "updated" : "created",
      entity: "Media",
      entityId: media.id,
      summary: input.replaceId ? `Replaced a file in the Media Library (${input.filename})` : `Uploaded “${input.filename}” to the Media Library`,
    },
  };
});

export const saveMediaDetails = adminAction(mediaDetailsSchema, async (input) => {
  const m = await prisma.media.update({
    where: { id: input.id },
    data: {
      alt: input.alt,
      caption: input.caption || null,
      credit: input.credit || null,
      tags: [...new Set(input.tags.map((t) => t.toLowerCase()))],
      focalX: input.focalX,
      focalY: input.focalY,
    },
    select: { id: true, alt: true, url: true },
  });
  return {
    message: "Saved.",
    tags: [TAGS.media],
    audit: { action: "updated", entity: "Media", entityId: m.id, summary: `Updated the details of a file in the Media Library` },
  };
});

/** Quick save of just alt text (used by the "add a description" reminder). */
export const saveAltText = adminAction(z.object({ id: z.string().min(1), alt: z.string().trim().min(1, "Please describe the picture.").max(300) }), async ({ id, alt }) => {
  await prisma.media.update({ where: { id }, data: { alt } });
  return { message: "Saved.", tags: [TAGS.media], audit: { action: "updated", entity: "Media", entityId: id, summary: "Added a picture description" } };
});

export const getMediaUsage = adminAction(z.object({ id: z.string().min(1) }), async ({ id }) => {
  const uses: MediaUse[] = await findMediaUsage(id);
  return { message: "", data: uses };
});

/** Deleting is blocked while the file is in use: the owner sees exactly where. */
export const deleteMediaItem = adminAction(z.object({ id: z.string().min(1) }), async ({ id }) => {
  const m = await prisma.media.findUnique({ where: { id } });
  if (!m) throw new UserError("That file no longer exists. Please refresh the page.");
  const uses = await findMediaUsage(id);
  if (uses.length > 0) {
    throw new UserError(`This file is still used in ${uses.length} place${uses.length === 1 ? "" : "s"}. Change those first, then delete it.`);
  }
  await prisma.media.delete({ where: { id } });
  await deleteStored(m).catch((e) => console.error("[media delete file]", e));
  return {
    message: "File deleted.",
    tags: [TAGS.media],
    audit: { action: "deleted", entity: "Media", entityId: id, summary: `Deleted a file from the Media Library` },
  };
});
