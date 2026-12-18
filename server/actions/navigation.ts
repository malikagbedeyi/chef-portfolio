"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { navItemSchema } from "@/lib/validators/navigation";
import { adminAction } from "@/server/actions/_helpers";
import { nextOrder } from "@/server/collections";

/** Create or update a menu link. Only one link can be the highlighted button, so switching it on switches the others off. */
export const saveNavItem = adminAction(navItemSchema, async (input) => {
  const { id, ...data } = input;
  if (id) {
    await prisma.$transaction(async (tx) => {
      if (data.isButton) await tx.navItem.updateMany({ where: { id: { not: id }, isButton: true }, data: { isButton: false } });
      await tx.navItem.update({ where: { id }, data });
    });
    return { message: "Menu link saved.", tags: [TAGS.nav], audit: { action: "updated", entity: "NavItem", entityId: id, summary: `Edited the menu link “${data.label}”` } };
  }
  const order = await nextOrder("nav");
  const created = await prisma.$transaction(async (tx) => {
    if (data.isButton) await tx.navItem.updateMany({ where: { isButton: true }, data: { isButton: false } });
    return tx.navItem.create({ data: { ...data, order } });
  });
  return {
    message: "Menu link added.",
    tags: [TAGS.nav],
    data: { id: created.id },
    audit: { action: "created", entity: "NavItem", entityId: created.id, summary: `Added the menu link “${data.label}”` },
  };
});
