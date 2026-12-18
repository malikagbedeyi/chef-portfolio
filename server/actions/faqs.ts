"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { faqSchema } from "@/lib/validators/faq";
import { adminAction } from "@/server/actions/_helpers";
import { nextOrder } from "@/server/collections";

/** Create or update a question. */
export const saveFaq = adminAction(faqSchema, async (input) => {
  const { id, ...data } = input;
  if (id) {
    await prisma.faq.update({ where: { id }, data });
    return { message: "Question saved.", tags: [TAGS.faqs], audit: { action: "updated", entity: "Faq", entityId: id, summary: `Edited the question “${data.question}”` } };
  }
  const created = await prisma.faq.create({ data: { ...data, order: await nextOrder("faq") } });
  return {
    message: "Question added.",
    tags: [TAGS.faqs],
    data: { id: created.id },
    audit: { action: "created", entity: "Faq", entityId: created.id, summary: `Added the question “${data.question}”` },
  };
});
