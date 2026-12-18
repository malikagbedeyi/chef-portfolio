import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { mediaSelect, toMediaView } from "@/lib/media";
import { SOCIAL_PLATFORMS } from "@/lib/site-links";
import { PageHeader } from "@/components/admin/PageHeader";
import { SiteSettingsForm } from "@/components/admin/settings/SiteSettingsForm";
import type { SiteSettingsInput } from "@/lib/validators/site";

export const metadata: Metadata = { title: "Site Settings" };

const include = {
  logo: { select: mediaSelect },
  favicon: { select: mediaSelect },
  chefPortrait: { select: mediaSelect },
  ogImage: { select: mediaSelect },
} as const;

export default async function SettingsPage() {
  // The settings row always exists after seeding; if it somehow doesn't, start from friendly defaults.
  const row =
    (await prisma.siteSettings.findUnique({ where: { id: "default" }, include })) ??
    (await prisma.siteSettings.create({
      data: {
        id: "default",
        siteName: "My website",
        chefName: "Your name",
        chefTitle: "Private Chef",
        tagline: "Food made for the people at your table.",
        shortBio: "Tell your guests a little about you and how you cook.",
        email: "hello@example.com",
        seoTitle: "My website",
        seoDescription: "A private chef for dinners, events and special occasions.",
      },
      include,
    }));

  const platforms = new Set(SOCIAL_PLATFORMS.map((p) => p.value));
  const socials = (Array.isArray(row.socials) ? row.socials : [])
    .map((s) => s as { platform?: unknown; url?: unknown })
    .filter((s): s is { platform: string; url: string } => typeof s?.platform === "string" && typeof s?.url === "string" && platforms.has(s.platform))
    .map((s) => ({ platform: s.platform, url: s.url }));

  const defaultValues: SiteSettingsInput = {
    siteName: row.siteName,
    chefName: row.chefName,
    chefTitle: row.chefTitle,
    tagline: row.tagline,
    shortBio: row.shortBio,
    logoText: row.logoText ?? "",
    logoId: row.logoId,
    faviconId: row.faviconId,
    chefPortraitId: row.chefPortraitId,
    email: row.email,
    phone: row.phone ?? "",
    whatsapp: row.whatsapp ?? "",
    location: row.location ?? "",
    address: row.address ?? "",
    mapUrl: row.mapUrl ?? "",
    responseTimeText: row.responseTimeText ?? "",
    socials,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    ogImageId: row.ogImageId,
    announcementEnabled: row.announcementEnabled,
    announcementText: row.announcementText ?? "",
    announcementLink: row.announcementLink ?? "",
    footerText: row.footerText ?? "",
    copyrightName: row.copyrightName ?? "",
  };

  return (
    <>
      <PageHeader title="Site Settings" description="Your name, contact details, social links and how your website looks when it is shared. Changes go live as soon as you save." />
      <SiteSettingsForm
        defaultValues={defaultValues}
        media={{ logo: toMediaView(row.logo), favicon: toMediaView(row.favicon), chefPortrait: toMediaView(row.chefPortrait), ogImage: toMediaView(row.ogImage) }}
      />
    </>
  );
}
