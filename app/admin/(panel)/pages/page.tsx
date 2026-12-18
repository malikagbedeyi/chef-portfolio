import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PAGE_LINKS } from "@/lib/site-links";
import { PageHeader } from "@/components/admin/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Pages" };

export default async function PagesScreen() {
  const rows = await prisma.page.findMany({ select: { slug: true, title: true, isPublished: true, _count: { select: { sections: true } } } });
  const bySlug = new Map(rows.map((r) => [r.slug as string, r]));

  return (
    <>
      <PageHeader title="Pages" description="Your website has seven pages. Open one to change its title, reorder its sections, add new ones or see a preview." />
      <ul className="flex flex-col gap-2.5">
        {PAGE_LINKS.map((p) => {
          const row = bySlug.get(p.slug);
          if (!row) return null;
          const count = row._count.sections;
          return (
            <li key={p.slug}>
              <Link
                href={`/admin/pages/${p.slug.toLowerCase()}`}
                className="group flex items-center gap-4 rounded-theme border border-border bg-surface px-4 py-4 transition hover:border-primary/50 hover:shadow-sm sm:px-5"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-heading text-[1.2rem] leading-tight">{row.title}</span>
                    <Badge tone={row.isPublished ? "green" : "amber"}>{row.isPublished ? "Published" : "Hidden"}</Badge>
                  </span>
                  <span className="mt-1 block text-[0.86rem] text-muted">
                    <span className="font-mono text-[0.82rem]">{p.href}</span> · {count} {count === 1 ? "section" : "sections"}
                  </span>
                </span>
                <span className={buttonClasses("secondary", "sm", "pointer-events-none shrink-0")} aria-hidden>
                  Edit <ChevronRight className="size-4 transition group-hover:translate-x-0.5" />
                </span>
                <span className="sr-only">Edit the {row.title} page</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
