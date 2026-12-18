"use server";

import type { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { parseSectionData, sectionMeta, validateSectionData, type SectionTypeKey } from "@/lib/sections";
import {
  createSectionSchema,
  pageSettingsSchema,
  reorderSectionsSchema,
  sectionIdSchema,
  sectionSchema,
  sectionVisibleSchema,
} from "@/lib/validators/section";
import { adminAction, UserError } from "@/server/actions/_helpers";

type PageKey = Prisma.PageWhereUniqueInput["slug"];

/** "Home", "About"… as the owner knows the page. */
function pageName(page: { title: string; slug: string }) {
  return page.title || page.slug.charAt(0) + page.slug.slice(1).toLowerCase();
}

function sectionName(s: { adminLabel: string | null; heading: string | null; type: string }) {
  return s.adminLabel?.trim() || s.heading?.trim() || sectionMeta(s.type).label;
}

const orNull = (v: string) => (v.trim() === "" ? null : v.trim());

async function findSection(id: string) {
  const section = await prisma.section.findUnique({ where: { id }, include: { page: { select: { id: true, slug: true, title: true } } } });
  if (!section) throw new UserError("That section no longer exists. Please refresh the page.");
  return section;
}

/** Page title, search-engine text, share picture and the published switch. */
export const savePageSettings = adminAction(pageSettingsSchema, async (input) => {
  const slug = input.slug as PageKey;
  const page = await prisma.page.findUnique({ where: { slug } });
  if (!page) throw new UserError("That page no longer exists. Please refresh the page.");
  if (slug === "HOME" && !input.isPublished) throw new UserError("The Home page always stays on your website, so it can't be switched off.");
  if (input.ogImageId) {
    const media = await prisma.media.findUnique({ where: { id: input.ogImageId }, select: { kind: true } });
    if (!media) throw new UserError("That picture is no longer in your Media Library.", { ogImageId: "Please choose another picture." });
    if (media.kind !== "IMAGE") throw new UserError("The share picture must be a photo, not a video.", { ogImageId: "Please choose a photo." });
  }
  await prisma.page.update({
    where: { slug },
    data: {
      title: input.title,
      seoTitle: orNull(input.seoTitle),
      seoDescription: orNull(input.seoDescription),
      ogImageId: input.ogImageId,
      isPublished: input.isPublished,
    },
  });

  const name = pageName({ title: input.title, slug: page.slug });
  const publishChanged = page.isPublished !== input.isPublished;
  const titleChanged = page.title !== input.title;
  const summary = publishChanged
    ? input.isPublished
      ? `Put the ${name} page back on the website`
      : `Hid the ${name} page from the website`
    : titleChanged
      ? `Renamed the ${pageName({ title: page.title, slug: page.slug })} page to “${input.title}”`
      : `Changed the settings of the ${name} page`;

  return {
    message: publishChanged && !input.isPublished ? "Saved. This page is now hidden from your website." : "Page settings saved.",
    tags: publishChanged || titleChanged ? [TAGS.page(page.slug), TAGS.pages] : [TAGS.page(page.slug)],
    audit: { action: "updated", entity: "Page", entityId: page.id, summary },
  };
});

/** Add a new section at the end of a page. */
export const createSection = adminAction(createSectionSchema, async ({ pageSlug, type }) => {
  const page = await prisma.page.findUnique({ where: { slug: pageSlug as PageKey }, select: { id: true, slug: true, title: true } });
  if (!page) throw new UserError("That page no longer exists. Please refresh the page.");
  const meta = sectionMeta(type);
  const last = await prisma.section.aggregate({ where: { pageId: page.id }, _max: { order: true } });
  const created = await prisma.section.create({
    data: {
      pageId: page.id,
      type,
      order: (last._max.order ?? -1) + 1,
      isVisible: true,
      layout: meta.layouts?.[0]?.value ?? null,
      data: parseSectionData(type, {}) as Prisma.InputJsonValue,
    },
  });
  return {
    message: "Section added. Fill it in and save.",
    tags: [TAGS.page(page.slug)],
    data: { id: created.id },
    audit: { action: "created", entity: "Section", entityId: created.id, summary: `Added a new ${meta.label} section to ${pageName(page)}` },
  };
});

const FIELD_LABELS: Record<string, string> = {
  adminLabel: "name",
  eyebrow: "small label",
  heading: "heading",
  subheading: "sub-heading",
  body: "text",
  mediaId: "photo or video",
  media2Id: "second photo",
  ctaLabel: "button",
  ctaHref: "button",
  cta2Label: "second button",
  cta2Href: "second button",
  background: "background",
  layout: "layout",
  anchorId: "jump link",
  data: "settings",
};

function joinWords(words: string[]) {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

/** Save everything in the edit form of one section. */
export const saveSection = adminAction(sectionSchema, async (input) => {
  const section = await findSection(input.id);
  const type = section.type as SectionTypeKey;
  const meta = sectionMeta(type);

  // Always check against the stored type, never the one the browser sent.
  const checked = validateSectionData(type, input.data);
  if (!checked.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of checked.error.issues) fieldErrors[["data", ...issue.path].join(".")] ??= "Please check this setting.";
    throw new UserError("Please check the highlighted settings.", fieldErrors);
  }

  const uses = (f: (typeof meta.fields)[number]) => meta.fields.includes(f);
  const next: Prisma.SectionUncheckedUpdateInput = { adminLabel: orNull(input.adminLabel), data: checked.data as Prisma.InputJsonValue };
  if (uses("eyebrow")) next.eyebrow = orNull(input.eyebrow);
  if (uses("heading")) next.heading = orNull(input.heading);
  if (uses("subheading")) next.subheading = orNull(input.subheading);
  if (uses("body")) next.body = orNull(input.body);
  if (uses("anchorId")) next.anchorId = orNull(input.anchorId);
  if (uses("cta")) {
    next.ctaLabel = orNull(input.ctaLabel);
    next.ctaHref = orNull(input.ctaHref);
  }
  if (uses("cta2")) {
    next.cta2Label = orNull(input.cta2Label);
    next.cta2Href = orNull(input.cta2Href);
  }
  if (uses("background")) {
    const allowed = meta.backgrounds ?? ["DEFAULT"];
    if (!allowed.includes(input.background)) throw new UserError("That background isn't available for this kind of section.", { background: "Please choose another background." });
    next.background = input.background;
  }
  if (uses("layout")) {
    const allowed = meta.layouts?.map((l) => l.value) ?? [];
    if (allowed.length && !allowed.includes(input.layout)) throw new UserError("Please choose one of the layouts.", { layout: "Please choose a layout." });
    next.layout = input.layout || null;
  }

  const mediaSlots = [
    ["mediaId", input.mediaId, uses("media")],
    ["media2Id", input.media2Id, uses("media2")],
  ] as const;
  for (const [key, id, used] of mediaSlots) {
    if (!used) continue;
    if (id) {
      const media = await prisma.media.findUnique({ where: { id }, select: { kind: true } });
      if (!media) throw new UserError("That picture is no longer in your Media Library.", { [key]: "Please choose another one." });
      const kinds = meta.mediaKinds ?? ["IMAGE"];
      if (!kinds.includes(media.kind)) {
        const wanted = kinds.length === 2 ? "photo or video" : kinds[0] === "VIDEO" ? "video" : "photo";
        throw new UserError(`This section needs a ${wanted}.`, { [key]: `Please choose a ${wanted}.` });
      }
    }
    next[key] = id;
  }
  if (uses("background") && uses("media") && next.background === "MEDIA" && !next.mediaId) {
    throw new UserError("Choose a photo for the background, or pick a different background.", { mediaId: "A photo is needed for this background." });
  }

  await prisma.section.update({ where: { id: section.id }, data: next });

  const changed: string[] = [];
  const mark = (label: string, before: unknown, after: unknown) => {
    if ((before ?? "") !== (after ?? "") && !changed.includes(label)) changed.push(label);
  };
  mark(FIELD_LABELS.adminLabel!, section.adminLabel, next.adminLabel);
  for (const [key, label] of [
    ["eyebrow", "small label"],
    ["heading", "heading"],
    ["subheading", "sub-heading"],
    ["body", "text"],
    ["anchorId", "jump link"],
    ["background", "background"],
    ["layout", "layout"],
  ] as const) {
    if (key in next) mark(label, section[key], next[key]);
  }
  if ("mediaId" in next) mark("photo or video", section.mediaId, next.mediaId);
  if ("media2Id" in next) mark("second photo", section.media2Id, next.media2Id);
  if ("ctaLabel" in next) {
    mark("button", section.ctaLabel, next.ctaLabel);
    mark("button", section.ctaHref, next.ctaHref);
  }
  if ("cta2Label" in next) {
    mark("second button", section.cta2Label, next.cta2Label);
    mark("second button", section.cta2Href, next.cta2Href);
  }
  if (JSON.stringify(parseSectionData(type, section.data)) !== JSON.stringify(checked.data)) changed.push("settings");

  const where = `${pageName(section.page)} › ${sectionName({ ...section, adminLabel: next.adminLabel as string | null, heading: ("heading" in next ? next.heading : section.heading) as string | null })}`;
  const summary = changed.length ? `Changed the ${joinWords(changed)} on ${where}` : `Saved ${where} (no changes)`;

  return {
    message: "Section saved.",
    tags: [TAGS.page(section.page.slug)],
    audit: { action: "updated", entity: "Section", entityId: section.id, summary },
  };
});

/** Copy a section. The copy sits right after the original and stays hidden until it is switched on. */
export const duplicateSection = adminAction(sectionIdSchema, async ({ id }) => {
  const s = await findSection(id);
  const copy = await prisma.$transaction(async (tx) => {
    await tx.section.updateMany({ where: { pageId: s.pageId, order: { gt: s.order } }, data: { order: { increment: 1 } } });
    return tx.section.create({
      data: {
        pageId: s.pageId,
        type: s.type,
        order: s.order + 1,
        isVisible: false,
        adminLabel: `${sectionName(s)} (copy)`.slice(0, 80),
        anchorId: null,
        eyebrow: s.eyebrow,
        heading: s.heading,
        subheading: s.subheading,
        body: s.body,
        mediaId: s.mediaId,
        media2Id: s.media2Id,
        ctaLabel: s.ctaLabel,
        ctaHref: s.ctaHref,
        cta2Label: s.cta2Label,
        cta2Href: s.cta2Href,
        background: s.background,
        layout: s.layout,
        data: (s.data ?? {}) as Prisma.InputJsonValue,
      },
    });
  });
  return {
    message: "Copied. The copy is hidden until you switch it on.",
    tags: [TAGS.page(s.page.slug)],
    data: { id: copy.id },
    audit: { action: "created", entity: "Section", entityId: copy.id, summary: `Made a copy of “${sectionName(s)}” on ${pageName(s.page)}` },
  };
});

export const deleteSection = adminAction(sectionIdSchema, async ({ id }) => {
  const s = await findSection(id);
  await prisma.section.delete({ where: { id } });
  return {
    message: "Section deleted.",
    tags: [TAGS.page(s.page.slug)],
    audit: { action: "deleted", entity: "Section", entityId: id, summary: `Deleted “${sectionName(s)}” from ${pageName(s.page)}` },
  };
});

export const setSectionVisible = adminAction(sectionVisibleSchema, async ({ id, value }) => {
  const s = await findSection(id);
  await prisma.section.update({ where: { id }, data: { isVisible: value } });
  return {
    message: value ? "Now showing on your website." : "Now hidden from your website.",
    tags: [TAGS.page(s.page.slug)],
    audit: { action: "updated", entity: "Section", entityId: id, summary: `${value ? "Showed" : "Hid"} “${sectionName(s)}” on ${pageName(s.page)}` },
  };
});

/** Drag-and-drop order of all sections on a page. */
export const reorderSections = adminAction(reorderSectionsSchema, async ({ pageSlug, ids }) => {
  const page = await prisma.page.findUnique({ where: { slug: pageSlug as PageKey }, select: { id: true, slug: true, title: true, sections: { select: { id: true } } } });
  if (!page) throw new UserError("That page no longer exists. Please refresh the page.");
  const own = new Set(page.sections.map((s) => s.id));
  if (ids.length !== own.size || new Set(ids).size !== ids.length || !ids.every((id) => own.has(id))) {
    throw new UserError("The sections on this page changed. Please refresh the page and try again.");
  }
  await prisma.$transaction(ids.map((id, i) => prisma.section.update({ where: { id }, data: { order: i } })));
  return {
    message: "New order saved.",
    tags: [TAGS.page(page.slug)],
    audit: { action: "reordered", entity: "Section", summary: `Changed the order of the sections on ${pageName(page)}` },
  };
});
