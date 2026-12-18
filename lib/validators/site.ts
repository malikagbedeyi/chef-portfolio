import { z } from "zod";
import { SOCIAL_PLATFORMS } from "@/lib/site-links";

const platformValues = SOCIAL_PLATFORMS.map((p) => p.value) as [string, ...string[]];

/** A link on the website: one of its pages ("/about"), a web address, an email or a phone link. Empty is allowed. */
export const linkHref = z
  .string()
  .trim()
  .max(500, "That link is too long.")
  .refine((v) => v === "" || /^(\/(?!\/)[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+|tel:[^\s]+)$/i.test(v), "Please use a page from the list or a full web address that starts with https://");

/** A web address typed by hand. "instagram.com/chef" becomes "https://instagram.com/chef". Empty is allowed. */
const webAddress = (message: string) =>
  z
    .string()
    .trim()
    .max(500, "That web address is too long.")
    .transform((v) => (v && !/^[a-z][a-z0-9+.-]*:/i.test(v) ? `https://${v}` : v))
    .refine((v) => {
      if (v === "") return true;
      try {
        const u = new URL(v);
        return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".");
      } catch {
        return false;
      }
    }, message);

/** Keep only the digits: "+234 801 234 5678" → "2348012345678". */
export function whatsappDigits(v: string): string {
  return v.replace(/\D/g, "");
}

const mediaId = z.string().min(1).nullable();

export const socialSchema = z.object({
  platform: z.enum(platformValues, { error: "Please choose a platform." }),
  url: webAddress("Please paste the full web address of your profile.").refine((v) => v !== "", "Please paste the web address of your profile."),
});

export const siteSettingsSchema = z
  .object({
    // Identity
    siteName: z.string().trim().min(1, "Please enter the name of your website.").max(80),
    chefName: z.string().trim().min(1, "Please enter your name.").max(80),
    chefTitle: z.string().trim().min(1, "Please enter your job title.").max(120),
    tagline: z.string().trim().min(1, "Please write a short tagline.").max(200),
    shortBio: z.string().trim().min(1, "Please write a short bio.").max(1200),
    logoText: z.string().trim().max(60),
    logoId: mediaId,
    faviconId: mediaId,
    chefPortraitId: mediaId,
    // Contact
    email: z.string().trim().min(1, "Please enter your email address.").email("That doesn't look like an email address.").max(200),
    phone: z.string().trim().max(40),
    whatsapp: z
      .string()
      .trim()
      .max(40)
      .transform(whatsappDigits)
      .refine((v) => v === "" || (v.length >= 7 && v.length <= 15), "Please enter the full number with the country code, e.g. 2348012345678."),
    location: z.string().trim().max(160),
    address: z.string().trim().max(300),
    mapUrl: webAddress("Please paste the full web address of the map link."),
    responseTimeText: z.string().trim().max(200),
    // Social
    socials: z
      .array(socialSchema)
      .max(SOCIAL_PLATFORMS.length)
      .superRefine((rows, ctx) => {
        const seen = new Set<string>();
        rows.forEach((r, i) => {
          if (seen.has(r.platform)) ctx.addIssue({ code: "custom", path: [i, "platform"], message: "You have already added this platform." });
          seen.add(r.platform);
        });
      }),
    // SEO & sharing
    seoTitle: z.string().trim().min(1, "Please write a title.").max(120, "Please keep the title under 120 characters."),
    seoDescription: z.string().trim().min(1, "Please write a short description.").max(300, "Please keep the description under 300 characters."),
    ogImageId: mediaId,
    // Announcement bar
    announcementEnabled: z.boolean(),
    announcementText: z.string().trim().max(200, "Please keep the message under 200 characters."),
    announcementLink: linkHref,
    // Footer
    footerText: z.string().trim().max(500),
    copyrightName: z.string().trim().max(80),
  })
  .superRefine((v, ctx) => {
    if (v.announcementEnabled && !v.announcementText) {
      ctx.addIssue({ code: "custom", path: ["announcementText"], message: "Please write the message, or switch the bar off." });
    }
  });

export type SiteSettingsInput = z.input<typeof siteSettingsSchema>;
export type SiteSettingsValues = z.output<typeof siteSettingsSchema>;
