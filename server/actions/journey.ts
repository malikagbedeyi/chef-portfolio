"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { journeySchema } from "@/lib/validators/journey";
import { adminAction } from "@/server/actions/_helpers";
import { checkMedia, orNull } from "@/server/actions/_content";
import { nextOrder } from "@/server/collections";

/** Create or update a step of the chef's journey. */
export const saveJourneyStep = adminAction(journeySchema, async (input) => {
  const { id, place, mediaId, ...rest } = input;
  const data = { ...rest, place: orNull(place), mediaId: await checkMedia(mediaId, "mediaId") };
  if (id) {
    await prisma.timelineEntry.update({ where: { id }, data });
    return { message: "Step saved.", tags: [TAGS.timeline], audit: { action: "updated", entity: "TimelineEntry", entityId: id, summary: `Edited the journey step “${input.title}” (${input.year})` } };
  }
  const created = await prisma.timelineEntry.create({ data: { ...data, order: await nextOrder("timeline") } });
  return {
    message: "Step added.",
    tags: [TAGS.timeline],
    data: { id: created.id },
    audit: { action: "created", entity: "TimelineEntry", entityId: created.id, summary: `Added the journey step “${input.title}” (${input.year})` },
  };
});
