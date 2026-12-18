"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { adminAction, UserError } from "@/server/actions/_helpers";
import { COLLECTIONS, ENTITY_KEYS } from "@/server/collections";

const entity = z.enum(ENTITY_KEYS);

/** Drag-and-drop reorder. `ids` is the new order of (a subset of) a list; positions are reused so the rest of the list is untouched. */
export const reorderItems = adminAction(
  z.object({ entity, ids: z.array(z.string()).min(1).max(500) }),
  async ({ entity, ids }) => {
    const a = COLLECTIONS[entity];
    const current = await a.currentOrders(ids);
    if (current.length !== ids.length) throw new UserError("Some items were changed by someone else. Please refresh the page.");
    const slots = current.map((c) => c.order).sort((x, y) => x - y);
    // Equal order numbers would make the result unstable: spread them out.
    const distinct = new Set(slots).size === slots.length ? slots : slots.map((_, i) => (slots[0] ?? 0) + i);
    await prisma.$transaction(ids.map((id, i) => a.setOrder(id, distinct[i]!) as never));
    return { message: "New order saved.", tags: a.tags, audit: { action: "reordered", entity: a.entityName, summary: `Changed the order of ${a.label}s` } };
  },
);

export const setItemVisible = adminAction(
  z.object({ entity, id: z.string().min(1), value: z.boolean() }),
  async ({ entity, id, value }) => {
    const a = COLLECTIONS[entity];
    const name = await a.nameOf(id);
    await a.setVisible(id, value);
    return {
      message: value ? "Now showing on your website." : "Now hidden from your website.",
      tags: a.tags,
      audit: { action: "updated", entity: a.entityName, entityId: id, summary: `${value ? "Showed" : "Hid"} ${a.label} “${name}”` },
    };
  },
);

export const duplicateItem = adminAction(z.object({ entity, id: z.string().min(1) }), async ({ entity, id }) => {
  const a = COLLECTIONS[entity];
  const name = await a.nameOf(id);
  const newId = await a.duplicate(id);
  if (!newId) throw new UserError("That item no longer exists. Please refresh the page.");
  return {
    message: "Copied. The copy is hidden until you switch it on.",
    tags: a.tags,
    data: { id: newId },
    audit: { action: "created", entity: a.entityName, entityId: newId, summary: `Made a copy of ${a.label} “${name}”` },
  };
});

export const deleteItem = adminAction(z.object({ entity, id: z.string().min(1) }), async ({ entity, id }) => {
  const a = COLLECTIONS[entity];
  const name = await a.nameOf(id);
  await a.remove(id);
  return {
    message: "Deleted.",
    tags: a.tags,
    audit: { action: "deleted", entity: a.entityName, entityId: id, summary: `Deleted ${a.label} “${name}”` },
  };
});
