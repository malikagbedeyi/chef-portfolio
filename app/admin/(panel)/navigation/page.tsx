import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PAGE_SLUG_TO_HREF } from "@/lib/site-links";
import { PageHeader } from "@/components/admin/PageHeader";
import { NavigationManager } from "@/components/admin/navigation/NavigationManager";

export const metadata: Metadata = { title: "Navigation" };

export default async function NavigationPage() {
  const [items, pages] = await Promise.all([
    prisma.navItem.findMany({ orderBy: { order: "asc" } }),
    prisma.page.findMany({ where: { isPublished: false }, select: { slug: true } }),
  ]);
  const hiddenHrefs = pages.map((p) => PAGE_SLUG_TO_HREF[p.slug]).filter((h): h is string => !!h);
  return (
    <>
      <PageHeader title="Navigation" description="The links in the menu at the top of your website. Drag them to change the order." />
      <NavigationManager
        hiddenHrefs={hiddenHrefs}
        items={items.map((n) => ({ id: n.id, label: n.label, href: n.href, isButton: n.isButton, newTab: n.newTab, isVisible: n.isVisible }))}
      />
    </>
  );
}
