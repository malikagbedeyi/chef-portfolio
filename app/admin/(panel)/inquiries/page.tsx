import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { InquiriesManager, type InquiryRow } from "@/components/admin/inquiries/InquiriesManager";
import { eventDateLabel, longDateTime, shortDate } from "@/lib/admin-format";
import { inquiryWhere } from "@/lib/inquiry-filter";
import { INQUIRY_STATUSES, type InquiryStatusValue } from "@/lib/validators/inquiry";
import type { Inquiry } from "@/lib/generated/prisma/client";

export const metadata: Metadata = { title: "Inquiries" };

const PAGE_SIZE = 25;

function toRow(r: Inquiry): InquiryRow {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone,
    eventType: r.eventType,
    eventDate: r.eventDate ? eventDateLabel(r.eventDate) : null,
    guests: r.guests,
    location: r.location,
    budget: r.budget,
    message: r.message,
    status: r.status,
    notes: r.notes ?? "",
    receivedShort: shortDate(r.createdAt),
    receivedLong: longDateTime(r.createdAt),
  };
}

type SearchParams = { status?: string; q?: string; limit?: string; open?: string };

export default async function InquiriesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const status = INQUIRY_STATUSES.includes(sp.status as InquiryStatusValue) ? (sp.status as InquiryStatusValue) : undefined;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const limit = Math.min(Math.max(Number(sp.limit) || PAGE_SIZE, PAGE_SIZE), 1000);
  const where = inquiryWhere(status, q);

  const [rows, total, grouped, site, deepLinked] = await Promise.all([
    prisma.inquiry.findMany({ where, orderBy: { createdAt: "desc" }, take: limit }),
    prisma.inquiry.count({ where }),
    prisma.inquiry.groupBy({ by: ["status"], where: inquiryWhere(undefined, q), _count: { _all: true } }),
    prisma.siteSettings.findUnique({ where: { id: "default" }, select: { chefName: true } }),
    sp.open ? prisma.inquiry.findUnique({ where: { id: sp.open } }) : Promise.resolve(null),
  ]);

  const counts: Record<InquiryStatusValue | "ALL", number> = { ALL: 0, NEW: 0, READ: 0, REPLIED: 0, BOOKED: 0, ARCHIVED: 0 };
  for (const g of grouped) {
    counts[g.status] = g._count._all;
    counts.ALL += g._count._all;
  }

  return (
    <>
      <PageHeader title="Inquiries" description="Messages from people who want to book you or ask a question. Open one to reply, add private notes or keep track of where it stands." />
      <InquiriesManager
        items={rows.map(toRow)}
        counts={counts}
        total={total}
        status={status ?? "ALL"}
        q={q}
        limit={limit}
        pageSize={PAGE_SIZE}
        chefName={site?.chefName ?? ""}
        initialOpen={deepLinked ? toRow(deepLinked) : null}
      />
    </>
  );
}
