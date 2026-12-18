"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { reviewSchema } from "@/lib/validators/review";
import { adminAction } from "@/server/actions/_helpers";
import { checkMedia, orNull } from "@/server/actions/_content";
import { nextOrder } from "@/server/collections";

/** Create or update a guest review. */
export const saveReview = adminAction(reviewSchema, async (input) => {
  const { id, role, avatarId, ...rest } = input;
  const data = { ...rest, role: orNull(role), avatarId: await checkMedia(avatarId, "avatarId") };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
    return { message: "Review saved.", tags: [TAGS.testimonials], audit: { action: "updated", entity: "Testimonial", entityId: id, summary: `Edited the review from ${input.author}` } };
  }
  const created = await prisma.testimonial.create({ data: { ...data, order: await nextOrder("testimonial") } });
  return {
    message: "Review added.",
    tags: [TAGS.testimonials],
    data: { id: created.id },
    audit: { action: "created", entity: "Testimonial", entityId: created.id, summary: `Added a review from ${input.author}` },
  };
});
