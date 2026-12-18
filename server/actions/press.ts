"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { pressSchema } from "@/lib/validators/press";
import { adminAction } from "@/server/actions/_helpers";
import { checkMedia, orNull } from "@/server/actions/_content";
import { nextOrder } from "@/server/collections";

/** Create or update a press mention, award or feature. */
export const savePress = adminAction(pressSchema, async (input) => {
  const { id, quote, url, date, logoId, ...rest } = input;
  const data = {
    ...rest,
    quote: orNull(quote),
    url: orNull(url),
    // Noon UTC keeps the same calendar day in every time zone.
    date: date ? new Date(`${date}T12:00:00.000Z`) : null,
    logoId: await checkMedia(logoId, "logoId"),
  };
  if (id) {
    await prisma.pressItem.update({ where: { id }, data });
    return { message: "Saved.", tags: [TAGS.press], audit: { action: "updated", entity: "PressItem", entityId: id, summary: `Edited “${input.title}” from ${input.outlet}` } };
  }
  const created = await prisma.pressItem.create({ data: { ...data, order: await nextOrder("press") } });
  return {
    message: "Added.",
    tags: [TAGS.press],
    data: { id: created.id },
    audit: { action: "created", entity: "PressItem", entityId: created.id, summary: `Added “${input.title}” from ${input.outlet}` },
  };
});
