"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/auth";
import { inquiryFormSchema, type InquiryFormInput } from "@/lib/validators/inquiry-form";
import { zodFieldErrors } from "@/server/actions/_helpers";
import type { ActionResult } from "@/lib/action-result";

const MAX_PER_HOUR = 5;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Email the chef through Resend (plain fetch). Failure never blocks the visitor: the inquiry is already saved. */
async function notifyChef(i: { name: string; email: string; phone: string | null; eventType: string | null; eventDate: Date | null; guests: number | null; location: string | null; budget: string | null; message: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  try {
    const site = await prisma.siteSettings.findUnique({ where: { id: "default" }, select: { email: true, siteName: true } });
    const to = process.env.INQUIRY_NOTIFY_EMAIL || site?.email;
    if (!to) return;
    const rows: [string, string][] = [
      ["Name", i.name],
      ["Email", i.email],
      ["Phone", i.phone ?? "—"],
      ["Experience", i.eventType ?? "—"],
      ["Event date", i.eventDate ? i.eventDate.toISOString().slice(0, 10) : "—"],
      ["Guests", i.guests ? String(i.guests) : "—"],
      ["Location", i.location ?? "—"],
      ["Budget", i.budget ?? "—"],
    ];
    const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nMessage:\n${i.message}`;
    const html = `<h2 style="font-family:sans-serif">New enquiry from ${esc(i.name)}</h2><table style="font-family:sans-serif;font-size:15px" cellpadding="6">${rows
      .map(([k, v]) => `<tr><td style="color:#666">${esc(k)}</td><td><strong>${esc(v)}</strong></td></tr>`)
      .join("")}</table><p style="font-family:sans-serif;font-size:15px;white-space:pre-wrap">${esc(i.message)}</p>`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.INQUIRY_FROM_EMAIL || "Website <onboarding@resend.dev>",
        to: [to],
        reply_to: i.email,
        subject: `New enquiry from ${i.name}`,
        text,
        html,
      }),
    });
    if (!res.ok) console.error("[inquiry email] Resend answered", res.status, await res.text().catch(() => ""));
  } catch (e) {
    console.error("[inquiry email]", e);
  }
}

export async function submitInquiry(raw: InquiryFormInput): Promise<ActionResult> {
  const parsed = inquiryFormSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) };
  }
  const v = parsed.data;

  // Honeypot: bots fill the hidden field. Pretend it worked, save nothing.
  if (v.website) return { ok: true, message: "Thank you." };

  if (v.eventDate) {
    const earliest = new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString().slice(0, 10); // tolerate time zones
    if (v.eventDate < earliest) return { ok: false, message: "Please check the highlighted fields.", fieldErrors: { eventDate: "Please choose a date that is today or later." } };
  }

  const ip = await getClientIp();
  if (ip !== "unknown") {
    const recent = await prisma.inquiry.count({ where: { ip, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } } });
    if (recent >= MAX_PER_HOUR) {
      return { ok: false, message: "You've sent several enquiries in the last hour. Please wait a little before sending another, or contact us by phone or WhatsApp." };
    }
  }

  const eventDate = v.eventDate ? new Date(`${v.eventDate}T12:00:00.000Z`) : null;
  const saved = await prisma.inquiry.create({
    data: {
      name: v.name,
      email: v.email,
      phone: v.phone || null,
      eventType: v.eventType || null,
      eventDate,
      guests: v.guests ? Number(v.guests) : null,
      location: v.location || null,
      budget: v.budget || null,
      message: v.message,
      ip: ip === "unknown" ? null : ip,
    },
  });
  await notifyChef({ name: saved.name, email: saved.email, phone: saved.phone, eventType: saved.eventType, eventDate: saved.eventDate, guests: saved.guests, location: saved.location, budget: saved.budget, message: saved.message });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Thank you." };
}
