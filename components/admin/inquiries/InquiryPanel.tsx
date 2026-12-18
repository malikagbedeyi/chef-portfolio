"use client";

import type { ReactNode } from "react";
import { Mail, MessageCircle } from "lucide-react";
import { ItemForm } from "@/components/admin/CollectionManager";
import { buttonClasses } from "@/components/ui/Button";
import { SelectField, TextareaField } from "@/components/ui/form";
import { useActionForm } from "@/lib/use-action-form";
import { INQUIRY_STATUSES, INQUIRY_STATUS_HELP, INQUIRY_STATUS_LABEL, inquiryUpdateSchema } from "@/lib/validators/inquiry";
import { saveInquiry } from "@/server/actions/inquiries";
import type { InquiryRow } from "@/components/admin/inquiries/InquiriesManager";

const STATUS_OPTIONS = INQUIRY_STATUSES.map((s) => ({ value: s, label: INQUIRY_STATUS_LABEL[s], description: INQUIRY_STATUS_HELP[s] }));

/** A link that opens the person's own email app with a polite, ready-to-edit reply. */
export function replyHref(row: InquiryRow, chefName: string): string {
  const firstName = row.name.trim().split(/\s+/)[0] || "there";
  const subject = row.eventType ? `Re: your enquiry about ${row.eventType}` : "Re: your enquiry";
  const body = [
    `Hello ${firstName},`,
    "",
    "Thank you so much for getting in touch. I'd love to hear more about what you have in mind.",
    "",
    "",
    "Warm regards,",
    chefName,
  ].join("\n");
  return `mailto:${row.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** WhatsApp link from the digits of the phone number, or null when there aren't enough digits. */
export function whatsappHref(phone: string | null): string | null {
  const digits = (phone ?? "").replace(/\D/g, "").replace(/^00/, "");
  return digits.length >= 7 ? `https://wa.me/${digits}` : null;
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[0.78rem] font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-0.5 break-words text-[0.95rem]">{children}</dd>
    </div>
  );
}

type Ctx = { formId: string; setDirty: (d: boolean) => void; setSaving: (s: boolean) => void };

export function InquiryPanelBody({ row, chefName, ctx, onSaved }: { row: InquiryRow; chefName: string; ctx: Ctx; onSaved: () => void }) {
  // Opening a new inquiry marks it as read, so show it as read from the start.
  const { form, submit, saving } = useActionForm({
    schema: inquiryUpdateSchema,
    defaultValues: { id: row.id, status: row.status === "NEW" ? "READ" : row.status, notes: row.notes },
    action: saveInquiry,
    onSuccess: onSaved,
  });
  const whatsapp = whatsappHref(row.phone);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        <a href={replyHref(row, chefName)} className={buttonClasses("primary")}>
          <Mail className="size-4" /> Reply by email
        </a>
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={buttonClasses("secondary")}>
            <MessageCircle className="size-4" /> WhatsApp
          </a>
        )}
      </div>

      <section aria-label="Details" className="rounded-theme border border-border bg-surface p-5">
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <Detail label="Name">{row.name}</Detail>
          <Detail label="Email">
            <a href={`mailto:${row.email}`} className="text-primary underline underline-offset-2">{row.email}</a>
          </Detail>
          {row.phone && <Detail label="Phone">{row.phone}</Detail>}
          {row.eventType && <Detail label="What they are asking about">{row.eventType}</Detail>}
          {row.eventDate && <Detail label="Event date">{row.eventDate}</Detail>}
          {row.guests !== null && <Detail label="Number of guests">{row.guests}</Detail>}
          {row.location && <Detail label="Where">{row.location}</Detail>}
          {row.budget && <Detail label="Budget">{row.budget}</Detail>}
          <Detail label="Received">{row.receivedLong}</Detail>
        </dl>
      </section>

      <section aria-label="Their message">
        <h3 className="mb-2 text-[0.86rem] font-semibold">Their message</h3>
        <p className="whitespace-pre-wrap rounded-theme border border-border bg-surface p-5 text-[0.95rem] leading-relaxed">{row.message}</p>
      </section>

      <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
        <SelectField name="status" label="Where this inquiry stands" help="Only you can see this. It helps you keep track." options={STATUS_OPTIONS} />
        <TextareaField
          name="notes"
          label="Private notes"
          help="Only you can see this. It is never shown to the person who wrote to you."
          placeholder="For example: called on Tuesday, wants a tasting first."
          rows={5}
          maxLength={4000}
        />
      </ItemForm>
    </div>
  );
}
