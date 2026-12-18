"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { dishCategorySchema, dishCreateSchema, dishSchema } from "@/lib/validators/dish";
import { adminAction, UserError } from "@/server/actions/_helpers";
import { checkMedia, orNull } from "@/server/actions/_content";
import { nextOrder, slugify } from "@/server/collections";

async function checkCategory(id: string): Promise<string | null> {
  if (!id) return null;
  const found = await prisma.dishCategory.findUnique({ where: { id }, select: { id: true } });
  if (!found) throw new UserError("That menu section no longer exists. Please choose another.", { categoryId: "Please choose another menu section." });
  return found.id;
}

async function freeDishSlug(base: string): Promise<string> {
  let slug = base;
  let n = 2;
  while (await prisma.dish.findUnique({ where: { slug }, select: { id: true } })) slug = `${base}-${n++}`;
  return slug;
}

/** Add a dish from the small dialog. It starts hidden until the owner has filled in the details and switched it on. */
export const createDish = adminAction(dishCreateSchema, async (input) => {
  const categoryId = await checkCategory(input.categoryId);
  const mediaId = await checkMedia(input.mediaId, "mediaId");
  const created = await prisma.dish.create({
    data: { name: input.name, slug: await freeDishSlug(slugify(input.name)), description: "", categoryId, mediaId, isVisible: false, order: await nextOrder("dish") },
  });
  return {
    message: "Dish added. Add the details, then switch it on when it's ready.",
    tags: [TAGS.dishes],
    data: { id: created.id },
    audit: { action: "created", entity: "Dish", entityId: created.id, summary: `Added the dish “${input.name}”` },
  };
});

/** Save everything about a dish. */
export const saveDish = adminAction(dishSchema, async (input) => {
  const { id, categoryId, mediaId, slug: typedSlug, story, ...rest } = input;
  const slug = slugify(typedSlug || input.name);
  const clash = await prisma.dish.findFirst({ where: { slug, NOT: { id } }, select: { id: true } });
  if (clash) {
    const msg = "Another dish already uses this web address. Please change it.";
    throw new UserError(msg, { slug: msg });
  }
  await prisma.dish.update({
    where: { id },
    data: { ...rest, slug, story: orNull(story), categoryId: await checkCategory(categoryId), mediaId: await checkMedia(mediaId, "mediaId") },
  });
  return {
    message: "Dish saved.",
    tags: [TAGS.dishes],
    audit: { action: "updated", entity: "Dish", entityId: id, summary: `Edited the dish “${input.name}”` },
  };
});

/** Create or update a menu section. */
export const saveDishCategory = adminAction(dishCategorySchema, async (input) => {
  const { id, description, ...rest } = input;
  const data = { ...rest, description: orNull(description) };
  if (id) {
    await prisma.dishCategory.update({ where: { id }, data });
    return { message: "Menu section saved.", tags: [TAGS.dishes], audit: { action: "updated", entity: "DishCategory", entityId: id, summary: `Edited the menu section “${input.name}”` } };
  }
  let slug = slugify(input.name);
  const base = slug;
  let n = 2;
  while (await prisma.dishCategory.findUnique({ where: { slug }, select: { id: true } })) slug = `${base}-${n++}`;
  const created = await prisma.dishCategory.create({ data: { ...data, slug, order: await nextOrder("dishCategory") } });
  return {
    message: "Menu section added.",
    tags: [TAGS.dishes],
    data: { id: created.id },
    audit: { action: "created", entity: "DishCategory", entityId: created.id, summary: `Added the menu section “${input.name}”` },
  };
});
