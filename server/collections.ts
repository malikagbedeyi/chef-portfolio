import "server-only";
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
export { slugify } from "@/lib/slugify";

/**
 * One adapter per list in the dashboard. The generic actions in server/actions/collection.ts
 * (reorder, show/hide, duplicate, delete) work for all of them through this table.
 */
export const ENTITY_KEYS = [
  "dish",
  "dishCategory",
  "service",
  "galleryItem",
  "galleryCategory",
  "testimonial",
  "press",
  "timeline",
  "stat",
  "faq",
  "nav",
] as const;
export type EntityKey = (typeof ENTITY_KEYS)[number];

type Adapter = {
  /** Plain words used in messages: "dish", "review" */
  label: string;
  entityName: string; // for AuditLog.entity
  tags: string[];
  /** Name shown in "Recent changes" */
  nameOf: (id: string) => Promise<string>;
  currentOrders: (ids: string[]) => Promise<{ id: string; order: number }[]>;
  setOrder: (id: string, order: number) => ReturnType<typeof prisma.dish.update> | Promise<unknown>;
  setVisible: (id: string, value: boolean) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
  duplicate: (id: string) => Promise<string | null>;
  hasVisibility: boolean;
};

async function uniqueSlug(base: string, exists: (slug: string) => Promise<boolean>): Promise<string> {
  let slug = base;
  let n = 2;
  while (await exists(slug)) slug = `${base}-${n++}`;
  return slug;
}

export const COLLECTIONS: Record<EntityKey, Adapter> = {
  dish: {
    label: "dish",
    entityName: "Dish",
    tags: [TAGS.dishes],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.dish.findUnique({ where: { id }, select: { name: true } }))?.name ?? "a dish",
    currentOrders: (ids) => prisma.dish.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.dish.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.dish.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.dish.delete({ where: { id } }),
    duplicate: async (id) => {
      const d = await prisma.dish.findUnique({ where: { id } });
      if (!d) return null;
      const slug = await uniqueSlug(`${d.slug}-copy`, async (s) => !!(await prisma.dish.findUnique({ where: { slug: s } })));
      const max = await prisma.dish.aggregate({ _max: { order: true } });
      const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = d;
      void _id; void _c; void _u;
      const created = await prisma.dish.create({ data: { ...rest, name: `${d.name} (copy)`, slug, order: (max._max.order ?? 0) + 1, isVisible: false } });
      return created.id;
    },
  },
  dishCategory: {
    label: "menu section",
    entityName: "DishCategory",
    tags: [TAGS.dishes],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.dishCategory.findUnique({ where: { id }, select: { name: true } }))?.name ?? "a menu section",
    currentOrders: (ids) => prisma.dishCategory.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.dishCategory.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.dishCategory.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.dishCategory.delete({ where: { id } }),
    duplicate: async (id) => {
      const c = await prisma.dishCategory.findUnique({ where: { id } });
      if (!c) return null;
      const slug = await uniqueSlug(`${c.slug}-copy`, async (s) => !!(await prisma.dishCategory.findUnique({ where: { slug: s } })));
      const max = await prisma.dishCategory.aggregate({ _max: { order: true } });
      const created = await prisma.dishCategory.create({
        data: { name: `${c.name} (copy)`, slug, description: c.description, order: (max._max.order ?? 0) + 1, isVisible: false },
      });
      return created.id;
    },
  },
  service: {
    label: "experience",
    entityName: "Service",
    tags: [TAGS.services],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.service.findUnique({ where: { id }, select: { title: true } }))?.title ?? "an experience",
    currentOrders: (ids) => prisma.service.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.service.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.service.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.service.delete({ where: { id } }),
    duplicate: async (id) => {
      const s = await prisma.service.findUnique({ where: { id } });
      if (!s) return null;
      const slug = await uniqueSlug(`${s.slug}-copy`, async (x) => !!(await prisma.service.findUnique({ where: { slug: x } })));
      const max = await prisma.service.aggregate({ _max: { order: true } });
      const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = s;
      void _id; void _c; void _u;
      const created = await prisma.service.create({ data: { ...rest, title: `${s.title} (copy)`, slug, order: (max._max.order ?? 0) + 1, isVisible: false } });
      return created.id;
    },
  },
  galleryItem: {
    label: "gallery item",
    entityName: "GalleryItem",
    tags: [TAGS.gallery],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.galleryItem.findUnique({ where: { id }, select: { title: true } }))?.title || "a gallery item",
    currentOrders: (ids) => prisma.galleryItem.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.galleryItem.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.galleryItem.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.galleryItem.delete({ where: { id } }),
    duplicate: async (id) => {
      const g = await prisma.galleryItem.findUnique({ where: { id } });
      if (!g) return null;
      const max = await prisma.galleryItem.aggregate({ _max: { order: true } });
      const created = await prisma.galleryItem.create({
        data: { mediaId: g.mediaId, title: g.title ? `${g.title} (copy)` : null, categoryId: g.categoryId, isFeatured: g.isFeatured, order: (max._max.order ?? 0) + 1, isVisible: false },
      });
      return created.id;
    },
  },
  galleryCategory: {
    label: "gallery category",
    entityName: "GalleryCategory",
    tags: [TAGS.gallery],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.galleryCategory.findUnique({ where: { id }, select: { name: true } }))?.name ?? "a gallery category",
    currentOrders: (ids) => prisma.galleryCategory.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.galleryCategory.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.galleryCategory.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.galleryCategory.delete({ where: { id } }),
    duplicate: async (id) => {
      const c = await prisma.galleryCategory.findUnique({ where: { id } });
      if (!c) return null;
      const slug = await uniqueSlug(`${c.slug}-copy`, async (s) => !!(await prisma.galleryCategory.findUnique({ where: { slug: s } })));
      const max = await prisma.galleryCategory.aggregate({ _max: { order: true } });
      const created = await prisma.galleryCategory.create({ data: { name: `${c.name} (copy)`, slug, order: (max._max.order ?? 0) + 1, isVisible: false } });
      return created.id;
    },
  },
  testimonial: {
    label: "review",
    entityName: "Testimonial",
    tags: [TAGS.testimonials],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.testimonial.findUnique({ where: { id }, select: { author: true } }))?.author ?? "a review",
    currentOrders: (ids) => prisma.testimonial.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.testimonial.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.testimonial.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.testimonial.delete({ where: { id } }),
    duplicate: async (id) => {
      const t = await prisma.testimonial.findUnique({ where: { id } });
      if (!t) return null;
      const max = await prisma.testimonial.aggregate({ _max: { order: true } });
      const { id: _id, createdAt: _c, ...rest } = t;
      void _id; void _c;
      const created = await prisma.testimonial.create({ data: { ...rest, order: (max._max.order ?? 0) + 1, isVisible: false } });
      return created.id;
    },
  },
  press: {
    label: "press item",
    entityName: "PressItem",
    tags: [TAGS.press],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.pressItem.findUnique({ where: { id }, select: { outlet: true } }))?.outlet ?? "a press item",
    currentOrders: (ids) => prisma.pressItem.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.pressItem.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.pressItem.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.pressItem.delete({ where: { id } }),
    duplicate: async (id) => {
      const p = await prisma.pressItem.findUnique({ where: { id } });
      if (!p) return null;
      const max = await prisma.pressItem.aggregate({ _max: { order: true } });
      const { id: _id, createdAt: _c, ...rest } = p;
      void _id; void _c;
      const created = await prisma.pressItem.create({ data: { ...rest, order: (max._max.order ?? 0) + 1, isVisible: false } });
      return created.id;
    },
  },
  timeline: {
    label: "journey step",
    entityName: "TimelineEntry",
    tags: [TAGS.timeline],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.timelineEntry.findUnique({ where: { id }, select: { title: true } }))?.title ?? "a journey step",
    currentOrders: (ids) => prisma.timelineEntry.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.timelineEntry.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.timelineEntry.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.timelineEntry.delete({ where: { id } }),
    duplicate: async (id) => {
      const t = await prisma.timelineEntry.findUnique({ where: { id } });
      if (!t) return null;
      const max = await prisma.timelineEntry.aggregate({ _max: { order: true } });
      const { id: _id, ...rest } = t;
      void _id;
      const created = await prisma.timelineEntry.create({ data: { ...rest, order: (max._max.order ?? 0) + 1, isVisible: false } });
      return created.id;
    },
  },
  stat: {
    label: "number",
    entityName: "Stat",
    tags: [TAGS.stats],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.stat.findUnique({ where: { id }, select: { label: true } }))?.label ?? "a number",
    currentOrders: (ids) => prisma.stat.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.stat.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.stat.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.stat.delete({ where: { id } }),
    duplicate: async (id) => {
      const s = await prisma.stat.findUnique({ where: { id } });
      if (!s) return null;
      const max = await prisma.stat.aggregate({ _max: { order: true } });
      const created = await prisma.stat.create({ data: { value: s.value, label: s.label, order: (max._max.order ?? 0) + 1, isVisible: false } });
      return created.id;
    },
  },
  faq: {
    label: "question",
    entityName: "Faq",
    tags: [TAGS.faqs],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.faq.findUnique({ where: { id }, select: { question: true } }))?.question ?? "a question",
    currentOrders: (ids) => prisma.faq.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.faq.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.faq.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.faq.delete({ where: { id } }),
    duplicate: async (id) => {
      const f = await prisma.faq.findUnique({ where: { id } });
      if (!f) return null;
      const max = await prisma.faq.aggregate({ _max: { order: true } });
      const created = await prisma.faq.create({ data: { question: f.question, answer: f.answer, order: (max._max.order ?? 0) + 1, isVisible: false } });
      return created.id;
    },
  },
  nav: {
    label: "menu link",
    entityName: "NavItem",
    tags: [TAGS.nav],
    hasVisibility: true,
    nameOf: async (id) => (await prisma.navItem.findUnique({ where: { id }, select: { label: true } }))?.label ?? "a menu link",
    currentOrders: (ids) => prisma.navItem.findMany({ where: { id: { in: ids } }, select: { id: true, order: true } }),
    setOrder: (id, order) => prisma.navItem.update({ where: { id }, data: { order } }),
    setVisible: (id, v) => prisma.navItem.update({ where: { id }, data: { isVisible: v } }),
    remove: (id) => prisma.navItem.delete({ where: { id } }),
    duplicate: async (id) => {
      const n = await prisma.navItem.findUnique({ where: { id } });
      if (!n) return null;
      const max = await prisma.navItem.aggregate({ _max: { order: true } });
      const created = await prisma.navItem.create({ data: { label: `${n.label} (copy)`, href: n.href, isButton: false, newTab: n.newTab, order: (max._max.order ?? 0) + 1, isVisible: false } });
      return created.id;
    },
  },
};

/** Next position at the end of a list (use when creating a new row). */
export async function nextOrder(entity: EntityKey): Promise<number> {
  switch (entity) {
    case "dish": return ((await prisma.dish.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
    case "dishCategory": return ((await prisma.dishCategory.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
    case "service": return ((await prisma.service.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
    case "galleryItem": return ((await prisma.galleryItem.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
    case "galleryCategory": return ((await prisma.galleryCategory.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
    case "testimonial": return ((await prisma.testimonial.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
    case "press": return ((await prisma.pressItem.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
    case "timeline": return ((await prisma.timelineEntry.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
    case "stat": return ((await prisma.stat.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
    case "faq": return ((await prisma.faq.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
    case "nav": return ((await prisma.navItem.aggregate({ _max: { order: true } }))._max.order ?? 0) + 1;
  }
}
