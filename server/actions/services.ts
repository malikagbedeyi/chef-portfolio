"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { serviceCreateSchema, serviceSchema } from "@/lib/validators/service";
import { adminAction, UserError } from "@/server/actions/_helpers";
import { checkMedia, orNull } from "@/server/actions/_content";
import { nextOrder, slugify } from "@/server/collections";

async function freeServiceSlug(base: string): Promise<string> {
  let slug = base;
  let n = 2;
  while (await prisma.service.findUnique({ where: { slug }, select: { id: true } })) slug = `${base}-${n++}`;
  return slug;
}

/** Add an experience from the small dialog. It starts hidden until the details are filled in. */
export const createService = adminAction(serviceCreateSchema, async (input) => {
  const created = await prisma.service.create({
    data: {
      title: input.title,
      slug: await freeServiceSlug(slugify(input.title)),
      summary: input.summary,
      description: "",
      mediaId: await checkMedia(input.mediaId, "mediaId"),
      ctaLabel: "Enquire",
      isVisible: false,
      order: await nextOrder("service"),
    },
  });
  return {
    message: "Experience added. Add the details, then switch it on when it's ready.",
    tags: [TAGS.services],
    data: { id: created.id },
    audit: { action: "created", entity: "Service", entityId: created.id, summary: `Added the experience “${input.title}”` },
  };
});

/** Save everything about an experience. */
export const saveService = adminAction(serviceSchema, async (input) => {
  const { id, slug: typedSlug, mediaId, priceLabel, duration, guests, ctaLabel, ...rest } = input;
  const slug = slugify(typedSlug || input.title);
  const clash = await prisma.service.findFirst({ where: { slug, NOT: { id } }, select: { id: true } });
  if (clash) {
    const msg = "Another experience already uses this web address. Please change it.";
    throw new UserError(msg, { slug: msg });
  }
  await prisma.service.update({
    where: { id },
    data: { ...rest, slug, mediaId: await checkMedia(mediaId, "mediaId"), priceLabel: orNull(priceLabel), duration: orNull(duration), guests: orNull(guests), ctaLabel: orNull(ctaLabel) },
  });
  return {
    message: "Experience saved.",
    tags: [TAGS.services],
    audit: { action: "updated", entity: "Service", entityId: id, summary: `Edited the experience “${input.title}”` },
  };
});
