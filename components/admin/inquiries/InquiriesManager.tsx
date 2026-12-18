"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Download, Inbox, Search, Trash2 } from "lucide-react";
import { InquiryPanelBody } from "@/components/admin/inquiries/InquiryPanel";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { SidePanel } from "@/components/ui/SidePanel";
import { cn } from "@/lib/cn";
import { notify } from "@/lib/use-action-form";
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABEL, INQUIRY_STATUS_TONE, type InquiryStatusValue } from "@/lib/validators/inquiry";
import { deleteInquiry, markInquiryRead } from "@/server/actions/inquiries";

export type InquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  eventType: string | null;
  eventDate: string | null;
  guests: number | null;
  location: string | null;
  budget: string | null;
  message: string;
  status: InquiryStatusValue;
  notes: string;
  receivedShort: string;
  receivedLong: string;
};

type Filter = InquiryStatusValue | "ALL";

type Props = {
  items: InquiryRow[];
  counts: Record<Filter, number>;
  total: number;
  status: Filter;
  q: string;
  limit: number;
  pageSize: number;
  chefName: string;
  /** Inquiry named in ?open=… (it may not be in the current list) */
  initialOpen: InquiryRow | null;
};

export function InquiriesManager({ items, counts, total, status, q, limit, pageSize, chefName, initialOpen }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState<InquiryRow | null>(initialOpen);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [search, setSearch] = useState(q);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const formId = `${useId()}-inquiry`;

  // Latest data for the open inquiry (the list refreshes after saving), falling back to what was opened.
  const current = open ? (items.find((i) => i.id === open.id) ?? open) : null;

  const hrefFor = useCallback(
    (next: { status?: Filter; q?: string; limit?: number }) => {
      const params = new URLSearchParams();
      const s = next.status ?? status;
      const query = next.q ?? q;
      const lim = next.limit ?? limit;
      if (s !== "ALL") params.set("status", s);
      if (query) params.set("q", query);
      if (lim > pageSize) params.set("limit", String(lim));
      const qs = params.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [status, q, limit, pageSize, pathname],
  );

  function onSearch(value: string) {
    setSearch(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => router.replace(hrefFor({ q: value.trim(), limit: pageSize }), { scroll: false }), 350);
  }

  const markRead = useCallback(
    async (row: InquiryRow) => {
      if (row.status !== "NEW") return;
      const res = await markInquiryRead({ id: row.id });
      if (res.ok) router.refresh();
    },
    [router],
  );

  function openRow(row: InquiryRow) {
    setOpen(row);
    void markRead(row);
  }

  // Arriving from a link like /admin/inquiries?open=… : mark that inquiry as read too.
  const markedInitial = useRef(false);
  useEffect(() => {
    if (initialOpen && !markedInitial.current) {
      markedInitial.current = true;
      void markRead(initialOpen);
    }
  }, [initialOpen, markRead]);

  function closePanel() {
    setOpen(null);
    setDirty(false);
    setSaving(false);
  }

  async function remove() {
    if (!current) return;
    const res = notify(await deleteInquiry({ id: current.id }));
    if (res.ok) {
      setConfirmDelete(false);
      closePanel();
      router.refresh();
    }
  }

  const exportHref = `/api/admin/inquiries/export${(() => {
    const p = new URLSearchParams();
    if (status !== "ALL") p.set("status", status);
    if (q) p.set("q", q);
    const s = p.toString();
    return s ? `?${s}` : "";
  })()}`;

  const chips: { value: Filter; label: string }[] = [{ value: "ALL", label: "All" }, ...INQUIRY_STATUSES.map((s) => ({ value: s, label: INQUIRY_STATUS_LABEL[s] }))];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search by name, email or message" aria-label="Search inquiries" className="pl-10" />
        </div>
        <a href={exportHref} download className={buttonClasses("secondary")}>
          <Download className="size-4" /> Download as spreadsheet
        </a>
      </div>

      <div role="tablist" aria-label="Filter by status" className="mb-5 flex flex-wrap gap-2">
        {chips.map((c) => {
          const active = c.value === status;
          return (
            <Link
              key={c.value}
              role="tab"
              aria-selected={active}
              href={hrefFor({ status: c.value, limit: pageSize })}
              scroll={false}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.86rem] font-semibold transition",
                active ? "border-primary bg-primary text-on-primary" : "border-border-strong/50 bg-surface text-text-soft hover:border-primary hover:text-primary",
              )}
            >
              {c.label}
              <span className={cn("rounded-full px-1.5 text-xs", active ? "bg-white/20" : "bg-border/70 text-muted")}>{counts[c.value]}</span>
            </Link>
          );
        })}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Inbox className="size-6" />}
          title={q || status !== "ALL" ? "Nothing matches that" : "No inquiries yet"}
          text={q || status !== "ALL" ? "Try a different word, or look at all of your inquiries." : "When someone fills in the form on your Contact page, their message will appear here."}
          action={q || status !== "ALL" ? <Link href={pathname} className={buttonClasses("secondary")}>Show everything</Link> : undefined}
        />
      ) : (
        <>
          <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_8rem_6.5rem] gap-4 px-4 pb-2 text-[0.76rem] font-semibold uppercase tracking-wide text-muted sm:grid">
            <span>Who</span>
            <span>Asking about</span>
            <span>Received</span>
            <span>Status</span>
          </div>
          <ul className="flex flex-col gap-2.5">
            {items.map((row) => {
              const isNew = row.status === "NEW";
              return (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => openRow(row)}
                    className="flex w-full flex-col gap-1.5 rounded-theme border border-border bg-surface px-4 py-3.5 text-left transition hover:border-border-strong/60 sm:grid sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_8rem_6.5rem] sm:items-center sm:gap-4"
                  >
                    <span className="min-w-0">
                      <span className={cn("block truncate text-[0.98rem]", isNew ? "font-bold" : "font-semibold")}>{row.name}</span>
                      <span className="block truncate text-[0.84rem] text-muted">{row.email}</span>
                    </span>
                    <span className="truncate text-[0.9rem] text-text-soft">{row.eventType ?? "General question"}</span>
                    <span className="text-[0.86rem] text-muted">{row.receivedShort}</span>
                    <span>
                      <Badge tone={INQUIRY_STATUS_TONE[row.status]}>{INQUIRY_STATUS_LABEL[row.status]}</Badge>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {total > items.length && (
            <div className="mt-6 flex flex-col items-center gap-2">
              <p className="text-sm text-muted">Showing {items.length} of {total}</p>
              <Link href={hrefFor({ limit: limit + pageSize })} scroll={false} className={buttonClasses("secondary")}>
                Show more
              </Link>
            </div>
          )}
        </>
      )}

      <SidePanel
        open={!!open}
        onClose={closePanel}
        title={current?.name ?? "Inquiry"}
        subtitle={current ? `Received ${current.receivedLong}` : undefined}
        width="lg"
        dirty={dirty}
        footer={(requestClose) => (
          <>
            <Button variant="ghost" className="mr-auto text-red-700 hover:!bg-red-50" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="size-4" /> Delete
            </Button>
            <Button variant="secondary" onClick={requestClose}>{dirty ? "Cancel" : "Close"}</Button>
            <Button type="submit" form={formId} loading={saving}>Save changes</Button>
          </>
        )}
      >
        {current && (
          <InquiryPanelBody
            key={current.id}
            row={current}
            chefName={chefName}
            ctx={{ formId, setDirty, setSaving }}
            onSaved={() => router.refresh()}
          />
        )}
      </SidePanel>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={remove}
        title="Delete this inquiry?"
        message={`The message from ${current?.name ?? "this person"} will be removed for good, along with your notes. This can't be undone. If you just want it out of the way, set it to “Archived” instead.`}
        confirmLabel="Yes, delete it"
        cancelLabel="No, keep it"
      />
    </div>
  );
}
