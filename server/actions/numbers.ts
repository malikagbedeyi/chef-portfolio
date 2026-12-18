"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { statSchema } from "@/lib/validators/stat";
import { adminAction } from "@/server/actions/_helpers";
import { nextOrder } from "@/server/collections";

/** Create or update a number shown on the website ("14 — Years in professional kitchens"). */
export const saveStat = adminAction(statSchema, async (input) => {
  const { id, ...data } = input;
  if (id) {
    await prisma.stat.update({ where: { id }, data });
    return { message: "Number saved.", tags: [TAGS.stats], audit: { action: "updated", entity: "Stat", entityId: id, summary: `Edited the number “${input.value} ${input.label}”` } };
  }
  const created = await prisma.stat.create({ data: { ...data, order: await nextOrder("stat") } });
  return {
    message: "Number added.",
    tags: [TAGS.stats],
    data: { id: created.id },
    audit: { action: "created", entity: "Stat", entityId: created.id, summary: `Added the number “${input.value} ${input.label}”` },
  };
});
