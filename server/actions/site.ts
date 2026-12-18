"use server";

import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { siteSettingsSchema } from "@/lib/validators/site";
import { adminAction, UserError } from "@/server/actions/_helpers";

const orNull = (v: string) => (v === "" ? null : v);

/** Save everything on the Site Settings screen (the single settings row). */
export const saveSiteSettings = adminAction(siteSettingsSchema, async (input) => {
  const mediaIds = [input.logoId, input.faviconId, input.chefPortraitId, input.ogImageId].filter((v): v is string => !!v);
  if (mediaIds.length) {
    const found = await prisma.media.count({ where: { id: { in: [...new Set(mediaIds)] }, kind: "IMAGE" } });
    if (found !== new Set(mediaIds).size) throw new UserError("One of the photos you chose is no longer in your Media Library. Please choose it again.");
  }

  const data = {
    siteName: input.siteName,
    chefName: input.chefName,
    chefTitle: input.chefTitle,
    tagline: input.tagline,
    shortBio: input.shortBio,
    logoText: orNull(input.logoText),
    logoId: input.logoId,
    faviconId: input.faviconId,
    chefPortraitId: input.chefPortraitId,
    email: input.email,
    phone: orNull(input.phone),
    whatsapp: orNull(input.whatsapp),
    location: orNull(input.location),
    address: orNull(input.address),
    mapUrl: orNull(input.mapUrl),
    responseTimeText: orNull(input.responseTimeText),
    socials: input.socials.map((s) => ({ platform: s.platform, url: s.url })),
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
    ogImageId: input.ogImageId,
    announcementEnabled: input.announcementEnabled,
    announcementText: orNull(input.announcementText),
    announcementLink: orNull(input.announcementLink),
    footerText: orNull(input.footerText),
    copyrightName: orNull(input.copyrightName),
  };

  await prisma.siteSettings.upsert({ where: { id: "default" }, update: data, create: { id: "default", ...data } });

  return {
    message: "Your site settings are saved.",
    tags: [TAGS.site],
    audit: { action: "updated", entity: "SiteSettings", entityId: "default", summary: "Updated the site settings" },
  };
});
