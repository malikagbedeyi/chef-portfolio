import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ImageOff, Images, Inbox, MessageSquareQuote, Palette, Phone, Plus, UtensilsCrossed, Video } from "lucide-react";
import type { ReactNode } from "react";
import { prisma } from "@/lib/prisma";
import { requirePageAdmin } from "@/lib/auth";
import { Greeting } from "@/components/admin/overview/Greeting";
import { Badge } from "@/components/ui/Badge";
import { timeAgo, shortDate } from "@/lib/admin-format";
import { INQUIRY_STATUS_LABEL, INQUIRY_STATUS_TONE } from "@/lib/validators/inquiry";

export const metadata: Metadata = { title: "Overview" };

function Counter({ href, icon, value, label }: { href: string; icon: ReactNode; value: number; label: string }) {
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-theme-lg border border-border bg-surface p-4 transition hover:border-primary/40 hover:shadow-sm sm:p-5">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">{icon}</span>
      <span className="min-w-0">
        <span className="block font-heading text-[1.9rem] leading-none">{value}</span>
        <span className="mt-1 block text-[0.86rem] text-muted">{label}</span>
      </span>
    </Link>
  );
}

function QuickLink({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-theme border border-border bg-surface px-4 py-3 text-[0.92rem] font-semibold transition hover:border-primary/40 hover:text-primary">
      <span className="text-primary">{icon}</span>
      <span className="flex-1">{children}</span>
      <ArrowRight className="size-4 text-muted" aria-hidden />
    </Link>
  );
}

export default async function OverviewPage() {
  const admin = await requirePageAdmin();
  const [newInquiries, dishes, galleryItems, reviews, latest, changes, missingAlt] = await Promise.all([
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.dish.count(),
    prisma.galleryItem.count(),
    prisma.testimonial.count(),
    prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, eventType: true, status: true, createdAt: true } }),
    prisma.auditLog.findMany({
      where: { action: { not: "login" } },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, summary: true, createdAt: true, user: { select: { name: true } } },
    }),
    prisma.media.count({ where: { kind: "IMAGE", alt: "" } }),
  ]);
  const firstName = admin.name.trim().split(/\s+/)[0] || "there";
  const now = new Date();

  return (
    <div>
      <Greeting firstName={firstName} />

      <section aria-label="At a glance" className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Counter href="/admin/inquiries?status=NEW" icon={<Inbox className="size-5" />} value={newInquiries} label={newInquiries === 1 ? "new inquiry" : "new inquiries"} />
        <Counter href="/admin/dishes" icon={<UtensilsCrossed className="size-5" />} value={dishes} label={dishes === 1 ? "dish on your menus" : "dishes on your menus"} />
        <Counter href="/admin/gallery" icon={<Images className="size-5" />} value={galleryItems} label={galleryItems === 1 ? "photo or video in your gallery" : "photos and videos in your gallery"} />
        <Counter href="/admin/reviews" icon={<MessageSquareQuote className="size-5" />} value={reviews} label={reviews === 1 ? "review" : "reviews"} />
      </section>

      {missingAlt > 0 && (
        <div className="mb-8 flex items-start gap-4 rounded-theme-lg border border-amber-300/70 bg-amber-50 p-4 sm:p-5">
          <ImageOff className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden />
          <div className="text-[0.92rem] text-amber-950">
            <p className="font-semibold">
              {missingAlt === 1 ? "1 photo has no description." : `${missingAlt} photos have no description.`}
            </p>
            <p className="mt-0.5">
              Descriptions help people using screen readers and help Google. {" "}
              <Link href="/admin/media" className="font-semibold underline underline-offset-2">Fix them</Link>
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="latest-inquiries">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 id="latest-inquiries" className="font-heading text-[1.4rem]">Latest inquiries</h2>
              <Link href="/admin/inquiries" className="text-[0.86rem] font-semibold text-primary underline-offset-2 hover:underline">See all</Link>
            </div>
            {latest.length === 0 ? (
              <p className="rounded-theme-lg border border-dashed border-border-strong/50 bg-surface px-5 py-8 text-center text-[0.92rem] text-muted">
                No inquiries yet. When someone writes to you through your website, you will see them here.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {latest.map((i) => (
                  <li key={i.id}>
                    <Link href={`/admin/inquiries?open=${i.id}`} className="flex items-center gap-3 rounded-theme border border-border bg-surface px-4 py-3 transition hover:border-primary/40">
                      <span className="min-w-0 flex-1">
                        <span className={i.status === "NEW" ? "block truncate font-bold" : "block truncate font-semibold"}>{i.name}</span>
                        <span className="block truncate text-[0.84rem] text-muted">
                          {i.eventType ?? "General question"} · {shortDate(i.createdAt)}
                        </span>
                      </span>
                      <Badge tone={INQUIRY_STATUS_TONE[i.status]}>{INQUIRY_STATUS_LABEL[i.status]}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="recent-changes">
            <h2 id="recent-changes" className="mb-3 font-heading text-[1.4rem]">Recent changes</h2>
            {changes.length === 0 ? (
              <p className="rounded-theme-lg border border-dashed border-border-strong/50 bg-surface px-5 py-8 text-center text-[0.92rem] text-muted">
                Nothing has been changed yet. Your edits will be listed here.
              </p>
            ) : (
              <ul className="divide-y divide-border rounded-theme-lg border border-border bg-surface">
                {changes.map((c) => (
                  <li key={c.id} className="px-4 py-3">
                    <p className="text-[0.93rem]">{c.summary}</p>
                    <p className="mt-0.5 text-[0.8rem] text-muted">
                      {c.user?.name ?? "Someone"} · {timeAgo(c.createdAt, now)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section aria-labelledby="quick-links" className="min-w-0">
          <h2 id="quick-links" className="mb-3 font-heading text-[1.4rem]">Quick links</h2>
          <div className="flex flex-col gap-2">
            <QuickLink href="/admin/pages/home" icon={<Video className="size-[1.1rem]" />}>Change homepage video</QuickLink>
            <QuickLink href="/admin/dishes" icon={<Plus className="size-[1.1rem]" />}>Add a dish</QuickLink>
            <QuickLink href="/admin/theme" icon={<Palette className="size-[1.1rem]" />}>Change colours</QuickLink>
            <QuickLink href="/admin/inquiries?status=NEW" icon={<Inbox className="size-[1.1rem]" />}>See new inquiries</QuickLink>
            <QuickLink href="/admin/settings" icon={<Phone className="size-[1.1rem]" />}>Edit contact details</QuickLink>
          </div>
        </section>
      </div>
    </div>
  );
}
