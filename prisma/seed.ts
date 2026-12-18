/**
 * Seeds the demo chef "Elias Moreau" from content/seed-content.json.
 * Safe to run more than once: it never creates duplicates.
 *   npm run db:seed              → fills anything that is empty
 *   npm run db:seed -- --force   → also replaces page sections and the simple lists with the demo content
 */
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { imageSize } from "image-size";
import { createScriptPrisma } from "../scripts/_db";

const prisma = createScriptPrisma();
const FORCE = process.argv.includes("--force");
const root = process.cwd();

type MediaEntry = { key: string; kind: "IMAGE" | "VIDEO"; file: string; poster?: string; alt: string };
type Json = Record<string, unknown>;

const content = JSON.parse(readFileSync(path.join(root, "content/seed-content.json"), "utf8")) as Json & {
  media: MediaEntry[];
  site: Json & { chefPortrait: string; ogImage: string };
  theme: Json;
  nav: { label: string; href: string; isButton?: boolean }[];
  stats: { value: string; label: string }[];
  dishCategories: { name: string; slug: string; description?: string }[];
  dishes: (Json & { slug: string; name: string; category: string; media: string })[];
  services: (Json & { slug: string; media: string })[];
  galleryCategories: { name: string; slug: string }[];
  gallery: { media: string; title: string; category: string; isFeatured: boolean }[];
  testimonials: (Json & { avatar: string })[];
  press: (Json & { date?: string })[];
  timeline: (Json & { media: string })[];
  faqs: { question: string; answer: string }[];
  pages: Record<string, { title: string; seoTitle?: string; seoDescription?: string; sections: Json[] }>;
};

const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4" };

function probeVideo(abs: string): { duration: number | null; width: number | null; height: number | null } {
  const candidates = [process.env.FFPROBE_PATH, "ffprobe", path.join(process.env.HOME ?? "", ".local/cutbay-deps/bin/ffprobe")].filter(Boolean) as string[];
  for (const bin of candidates) {
    try {
      const out = execFileSync(bin, ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", abs], { encoding: "utf8", timeout: 15000 });
      const j = JSON.parse(out) as { streams?: { width?: number; height?: number }[]; format?: { duration?: string } };
      return { duration: j.format?.duration ? Number(j.format.duration) : null, width: j.streams?.[0]?.width ?? null, height: j.streams?.[0]?.height ?? null };
    } catch {
      /* try next */
    }
  }
  return { duration: null, width: null, height: null };
}

function dims(abs: string): { width: number | null; height: number | null } {
  try {
    const { width, height } = imageSize(readFileSync(abs));
    return { width: width ?? null, height: height ?? null };
  } catch {
    return { width: null, height: null };
  }
}

async function seedMedia(): Promise<Record<string, string>> {
  const ids: Record<string, string> = {};
  const missing: string[] = [];
  for (const m of content.media) {
    const abs = path.join(root, "public", m.file);
    const exists = existsSync(abs);
    if (!exists) missing.push(m.file);
    let width: number | null = null;
    let height: number | null = null;
    let duration: number | null = null;
    if (exists && m.kind === "IMAGE") ({ width, height } = dims(abs));
    if (exists && m.kind === "VIDEO") {
      ({ width, height, duration } = probeVideo(abs));
      if (!width && m.poster) ({ width, height } = dims(path.join(root, "public", m.poster)));
    }
    const data = {
      kind: m.kind,
      provider: "LOCAL" as const,
      url: m.file,
      posterUrl: m.poster ?? null,
      mimeType: MIME[path.extname(m.file).toLowerCase()] ?? null,
      bytes: exists ? statSync(abs).size : null,
      width,
      height,
      duration,
    };
    const found = await prisma.media.findFirst({ where: { provider: "LOCAL", url: m.file } });
    if (found) {
      // keep anything the owner edited (alt text, focal point, credit); refresh only technical details
      const row = await prisma.media.update({ where: { id: found.id }, data });
      ids[m.key] = row.id;
    } else {
      const row = await prisma.media.create({ data: { ...data, alt: m.alt, tags: [m.key.replace(/-\d+$/, "")] } });
      ids[m.key] = row.id;
    }
  }
  if (missing.length) {
    console.warn(`\n⚠ ${missing.length} placeholder file(s) are missing in /public. Run "npm run media:placeholders" and seed again:\n  ${missing.join("\n  ")}\n`);
  }
  return ids;
}

const mid = (ids: Record<string, string>, key: unknown): string | null => (typeof key === "string" ? (ids[key] ?? null) : null);

async function main() {
  const ids = await seedMedia();
  const s = content.site as Json;

  // Site settings (single row). Existing owner edits are kept; --force restores the demo text.
  const siteData = {
    siteName: s.siteName as string,
    chefName: s.chefName as string,
    chefTitle: s.chefTitle as string,
    tagline: s.tagline as string,
    shortBio: s.shortBio as string,
    logoText: (s.logoText as string) ?? null,
    chefPortraitId: mid(ids, s.chefPortrait),
    email: s.email as string,
    phone: (s.phone as string) ?? null,
    whatsapp: (s.whatsapp as string) ?? null,
    location: (s.location as string) ?? null,
    address: (s.address as string) ?? null,
    mapUrl: (s.mapUrl as string) || null,
    responseTimeText: (s.responseTimeText as string) ?? null,
    socials: s.socials as never,
    seoTitle: s.seoTitle as string,
    seoDescription: s.seoDescription as string,
    ogImageId: mid(ids, s.ogImage),
    announcementEnabled: Boolean(s.announcementEnabled),
    announcementText: (s.announcementText as string) ?? null,
    announcementLink: (s.announcementLink as string) ?? null,
    footerText: (s.footerText as string) ?? null,
    copyrightName: (s.copyrightName as string) ?? null,
  };
  await prisma.siteSettings.upsert({ where: { id: "default" }, create: { id: "default", ...siteData }, update: FORCE ? siteData : {} });

  const t = content.theme as Json;
  const themeData = {
    presetName: t.presetName as string, background: t.background as string, surface: t.surface as string, text: t.text as string,
    mutedText: t.mutedText as string, primary: t.primary as string, onPrimary: t.onPrimary as string, accent: t.accent as string,
    border: t.border as string, headingFont: t.headingFont as string, bodyFont: t.bodyFont as string, radius: t.radius as string,
    buttonStyle: t.buttonStyle as string, animations: Boolean(t.animations),
  };
  await prisma.theme.upsert({ where: { id: "default" }, create: { id: "default", ...themeData }, update: FORCE ? themeData : {} });

  // Simple lists without a unique key: fill when empty (or replace with --force).
  async function listIsEmpty(count: () => Promise<number>, clear: () => Promise<unknown>) {
    if (FORCE) await clear();
    return FORCE || (await count()) === 0;
  }

  if (await listIsEmpty(() => prisma.navItem.count(), () => prisma.navItem.deleteMany())) {
    await prisma.navItem.createMany({ data: content.nav.map((n, i) => ({ label: n.label, href: n.href, order: i, isButton: !!n.isButton })) });
  }
  if (await listIsEmpty(() => prisma.stat.count(), () => prisma.stat.deleteMany())) {
    await prisma.stat.createMany({ data: content.stats.map((x, i) => ({ ...x, order: i })) });
  }
  if (await listIsEmpty(() => prisma.faq.count(), () => prisma.faq.deleteMany())) {
    await prisma.faq.createMany({ data: content.faqs.map((x, i) => ({ ...x, order: i })) });
  }
  if (await listIsEmpty(() => prisma.testimonial.count(), () => prisma.testimonial.deleteMany())) {
    await prisma.testimonial.createMany({
      data: content.testimonials.map((x, i) => ({ quote: x.quote as string, author: x.author as string, role: (x.role as string) ?? null, rating: (x.rating as number) ?? 5, avatarId: mid(ids, x.avatar), order: i })),
    });
  }
  if (await listIsEmpty(() => prisma.pressItem.count(), () => prisma.pressItem.deleteMany())) {
    await prisma.pressItem.createMany({
      data: content.press.map((x, i) => ({
        type: x.type as "PRESS" | "AWARD" | "FEATURE",
        outlet: x.outlet as string,
        title: x.title as string,
        quote: (x.quote as string) ?? null,
        url: (x.url as string) ?? null,
        date: x.date ? new Date(x.date) : null,
        order: i,
      })),
    });
  }
  if (await listIsEmpty(() => prisma.timelineEntry.count(), () => prisma.timelineEntry.deleteMany())) {
    await prisma.timelineEntry.createMany({
      data: content.timeline.map((x, i) => ({ year: x.year as string, title: x.title as string, place: (x.place as string) ?? null, description: x.description as string, mediaId: mid(ids, x.media), order: i })),
    });
  }

  // Keyed by slug: upserts.
  const catIds: Record<string, string> = {};
  for (const [i, c] of content.dishCategories.entries()) {
    const row = await prisma.dishCategory.upsert({
      where: { slug: c.slug },
      create: { name: c.name, slug: c.slug, description: c.description ?? null, order: i },
      update: FORCE ? { name: c.name, description: c.description ?? null, order: i } : {},
    });
    catIds[c.slug] = row.id;
  }
  for (const [i, d] of content.dishes.entries()) {
    const data = {
      name: d.name,
      description: d.description as string,
      story: (d.story as string) ?? null,
      categoryId: catIds[d.category] ?? null,
      mediaId: mid(ids, d.media),
      dietary: (d.dietary as string[]) ?? [],
      isSignature: Boolean(d.isSignature),
      isFeatured: Boolean(d.isFeatured),
      order: i,
    };
    await prisma.dish.upsert({ where: { slug: d.slug }, create: { slug: d.slug, ...data }, update: FORCE ? data : {} });
  }
  for (const [i, sv] of content.services.entries()) {
    const data = {
      title: sv.title as string,
      summary: sv.summary as string,
      description: sv.description as string,
      mediaId: mid(ids, sv.media),
      priceLabel: (sv.priceLabel as string) ?? null,
      duration: (sv.duration as string) ?? null,
      guests: (sv.guests as string) ?? null,
      includes: (sv.includes as string[]) ?? [],
      ctaLabel: (sv.ctaLabel as string) ?? "Enquire",
      order: i,
    };
    await prisma.service.upsert({ where: { slug: sv.slug as string }, create: { slug: sv.slug as string, ...data }, update: FORCE ? data : {} });
  }

  const galCatIds: Record<string, string> = {};
  for (const [i, c] of content.galleryCategories.entries()) {
    const row = await prisma.galleryCategory.upsert({ where: { slug: c.slug }, create: { name: c.name, slug: c.slug, order: i }, update: FORCE ? { name: c.name, order: i } : {} });
    galCatIds[c.slug] = row.id;
  }
  if (await listIsEmpty(() => prisma.galleryItem.count(), () => prisma.galleryItem.deleteMany())) {
    await prisma.galleryItem.createMany({
      data: content.gallery
        .filter((g) => ids[g.media])
        .map((g, i) => ({ mediaId: ids[g.media]!, title: g.title, categoryId: galCatIds[g.category] ?? null, isFeatured: g.isFeatured, order: i })),
    });
  }

  // Pages and their sections: sections are only replaced when the page has none yet, or with --force.
  for (const [slug, p] of Object.entries(content.pages)) {
    const page = await prisma.page.upsert({
      where: { slug: slug as never },
      create: { slug: slug as never, title: p.title, seoTitle: p.seoTitle ?? null, seoDescription: p.seoDescription ?? null },
      update: FORCE ? { title: p.title, seoTitle: p.seoTitle ?? null, seoDescription: p.seoDescription ?? null } : {},
    });
    const existing = await prisma.section.count({ where: { pageId: page.id } });
    if (existing > 0 && !FORCE) continue;
    await prisma.$transaction([
      prisma.section.deleteMany({ where: { pageId: page.id } }),
      ...p.sections.map((sec, i) =>
        prisma.section.create({
          data: {
            pageId: page.id,
            type: sec.type as never,
            order: i,
            adminLabel: (sec.adminLabel as string) ?? null,
            anchorId: (sec.anchorId as string) ?? null,
            eyebrow: (sec.eyebrow as string) ?? null,
            heading: (sec.heading as string) ?? null,
            subheading: (sec.subheading as string) ?? null,
            body: (sec.body as string) ?? null,
            mediaId: mid(ids, sec.media),
            media2Id: mid(ids, sec.media2),
            ctaLabel: (sec.ctaLabel as string) ?? null,
            ctaHref: (sec.ctaHref as string) ?? null,
            cta2Label: (sec.cta2Label as string) ?? null,
            cta2Href: (sec.cta2Href as string) ?? null,
            background: ((sec.background as string) ?? "DEFAULT") as never,
            layout: (sec.layout as string) ?? null,
            data: (sec.data as never) ?? {},
          },
        }),
      ),
    ]);
  }

  // First owner account
  const adminCount = await prisma.adminUser.count();
  const email = (process.env.ADMIN_EMAIL ?? "admin@example.com").toLowerCase();
  if (adminCount === 0) {
    const password = process.env.ADMIN_PASSWORD;
    if (!password) throw new Error("ADMIN_PASSWORD is not set in .env, so the first admin can't be created.");
    await prisma.adminUser.create({
      data: { email, name: process.env.ADMIN_NAME ?? "Site Owner", passwordHash: await bcrypt.hash(password, 12), role: "OWNER" },
    });
    console.log(`Created the first admin account: ${email}`);
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  console.log(`\n✔ Seed finished${FORCE ? " (forced)" : ""}.`);
  console.log(`  Website:   ${site}`);
  console.log(`  Dashboard: ${site}/admin/login`);
  console.log(`  Login:     ${adminCount === 0 ? email : "(existing admin account — unchanged)"}\n`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
