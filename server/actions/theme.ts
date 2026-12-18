"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { themeSchema } from "@/lib/validators/theme";
import { adminAction } from "@/server/actions/_helpers";

/** Save the colours, fonts and look of the whole website. */
export const saveTheme = adminAction(themeSchema, async (input) => {
  await prisma.theme.upsert({ where: { id: "default" }, update: input, create: { id: "default", ...input } });
  return {
    message: "Your website's look has been updated.",
    tags: [TAGS.theme],
    audit: { action: "updated", entity: "Theme", entityId: "default", summary: `Changed the website's look (${input.presetName})` },
  };
});
