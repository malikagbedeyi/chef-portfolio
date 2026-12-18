import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { AuthError, assertSameOrigin, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABEL, type InquiryStatusValue } from "@/lib/validators/inquiry";
import { inquiryWhere } from "@/lib/inquiry-filter";

const HEADERS = ["Received", "Status", "Name", "Email", "Phone", "Experience", "Event date", "Guests", "Location", "Budget", "Message", "Private notes"];

/** One CSV cell: quoted, and made safe so spreadsheets don't run text that starts like a formula. */
function cell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=@\t\r]/.test(text) || (/^[+-]/.test(text) && !/^[+-]?[\d\s().-]+$/.test(text))) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

const day = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");

/** Download the inquiries as a spreadsheet file. ?status=NEW (optional) and ?q= follow the filter on screen. */
export async function GET(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requireAdmin();
  } catch (err) {
    const message = err instanceof AuthError ? err.message : "Please sign in again to continue.";
    return NextResponse.json({ message }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const statusParam = sp.get("status");
  const status = INQUIRY_STATUSES.includes(statusParam as InquiryStatusValue) ? (statusParam as InquiryStatusValue) : undefined;
  const rows = await prisma.inquiry.findMany({ where: inquiryWhere(status, sp.get("q")), orderBy: { createdAt: "desc" } });

  const lines = [HEADERS.map(cell).join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.createdAt.toISOString().slice(0, 16).replace("T", " "),
        INQUIRY_STATUS_LABEL[r.status],
        r.name,
        r.email,
        r.phone,
        r.eventType,
        day(r.eventDate),
        r.guests,
        r.location,
        r.budget,
        r.message,
        r.notes,
      ]
        .map(cell)
        .join(","),
    );
  }

  // The BOM makes Excel read the file as UTF-8, so names with accents show correctly.
  const body = `﻿${lines.join("\r\n")}\r\n`;
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
