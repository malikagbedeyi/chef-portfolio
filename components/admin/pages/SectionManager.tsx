"use client";

import { useCallback, useId, useMemo, useState } from "react";
import { Copy, LayoutTemplate, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { MediaThumb } from "@/components/ui/MediaImage";
import { Menu } from "@/components/ui/Menu";
import { SidePanel } from "@/components/ui/SidePanel";
import { SortableList } from "@/components/ui/SortableList";
import { Switch } from "@/components/ui/Switch";
import { AddSectionDialog } from "@/components/admin/pages/AddSectionDialog";
import { SectionArt } from "@/components/admin/pages/SectionArt";
import { SectionForm } from "@/components/admin/pages/SectionForm";
import type { SectionRow } from "@/components/admin/pages/types";
import { sectionMeta, type SectionTypeKey } from "@/lib/sections";
import { notify } from "@/lib/use-action-form";
import { cn } from "@/lib/cn";
import { createSection, deleteSection, duplicateSection, reorderSections, setSectionVisible } from "@/server/actions/pages";

const titleOf = (s: SectionRow) => s.adminLabel?.trim() || sectionMeta(s.type).label;
const oneLine = (v: string | null) => v?.replace(/\s+/g, " ").trim() ?? "";

/** The section list of a page: drag to reorder, show/hide, add, edit, copy and delete. */
export function SectionManager({ pageSlug, sections, onChanged }: { pageSlug: string; sections: SectionRow[]; onChanged: () => void }) {
  const [editId, setEditId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<SectionRow | null>(null);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const formId = `${useId()}-section`;

  // Once the refreshed list arrives from the server, the optimistic values are no longer needed.
  const [seen, setSeen] = useState(sections);
  if (seen !== sections) {
    setSeen(sections);
    setVisible({});
  }

  const editing = useMemo(() => sections.find((s) => s.id === editId) ?? null, [sections, editId]);
  const isShown = (s: SectionRow) => visible[s.id] ?? s.isVisible;

  const closePanel = useCallback(() => {
    setEditId(null);
    setDirty(false);
    setSaving(false);
  }, []);

  async function toggle(s: SectionRow, value: boolean) {
    setVisible((v) => ({ ...v, [s.id]: value }));
    const res = notify(await setSectionVisible({ id: s.id, value }));
    if (res.ok) onChanged();
    else setVisible((v) => ({ ...v, [s.id]: !value }));
  }

  async function duplicate(s: SectionRow) {
    const res = notify(await duplicateSection({ id: s.id }));
    if (res.ok) {
      onChanged();
      if (res.data?.id) setEditId(res.data.id);
    }
  }

  async function remove() {
    if (!deleting) return;
    const res = notify(await deleteSection({ id: deleting.id }));
    if (res.ok) {
      if (editId === deleting.id) closePanel();
      setDeleting(null);
      onChanged();
    }
  }

  async function reorder(ids: string[]) {
    const res = notify(await reorderSections({ pageSlug, ids }));
    if (res.ok) onChanged();
    return res.ok;
  }

  async function add(type: SectionTypeKey) {
    const res = notify(await createSection({ pageSlug, type }));
    if (res.ok && res.data) {
      setAdding(false);
      onChanged();
      setEditId(res.data.id);
    }
  }

  const addButton = (
    <Button onClick={() => setAdding(true)}>
      <Plus className="size-4" /> Add a section
    </Button>
  );

  return (
    <section aria-labelledby="sections-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-[14rem] flex-1">
          <h2 id="sections-heading" className="font-heading text-[1.35rem] leading-tight">Sections on this page</h2>
          <p className="mt-0.5 text-[0.86rem] text-muted">Drag to change the order. Use the switch to hide a section without deleting it.</p>
        </div>
        {sections.length > 0 && addButton}
      </div>

      {sections.length === 0 ? (
        <EmptyState
          icon={<LayoutTemplate className="size-6" />}
          title="This page has no sections yet"
          text="A page is built from sections, such as a big opening banner, some text beside a photo or your reviews. Add the first one."
          action={addButton}
        />
      ) : (
        <SortableList
          items={sections}
          getId={(s) => s.id}
          label="Sections on this page"
          onReorder={(ids) => reorder(ids)}
          renderItem={(s, { handle }) => {
            const shown = isShown(s);
            const meta = sectionMeta(s.type);
            const subtitle = oneLine(s.heading) || oneLine(s.eyebrow) || oneLine(s.body);
            return (
              <div className={cn("flex items-center gap-2 rounded-theme border border-border bg-surface p-2.5 pr-3 shadow-[0_1px_0_rgba(0,0,0,0.02)] transition hover:border-border-strong/60 sm:gap-3", !shown && "bg-surface/60")}>
                {handle}
                <button type="button" onClick={() => setEditId(s.id)} className="flex min-w-0 flex-1 items-center gap-3 rounded-theme-sm text-left">
                  {s.media ? (
                    <MediaThumb media={s.media} className={cn("h-12 w-[4.25rem] sm:h-16 sm:w-24", !shown && "opacity-50")} />
                  ) : (
                    <SectionArt type={s.type} className={cn("h-12 w-[4.25rem] shrink-0 border border-border sm:h-16 sm:w-24", !shown && "opacity-50")} />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-[0.98rem] font-semibold", !shown && "text-muted")}>{titleOf(s)}</span>
                    <span className={cn("mt-0.5 block truncate text-[0.84rem] text-muted", !subtitle && "italic")}>{subtitle || "No heading yet"}</span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge tone="primary">{meta.label}</Badge>
                      {!shown && <Badge>Hidden</Badge>}
                    </span>
                  </span>
                </button>
                <div className="flex flex-col items-center gap-0.5" title={shown ? "Showing on your website" : "Hidden from your website"}>
                  <Switch checked={shown} onChange={(v) => void toggle(s, v)} label={`Show “${titleOf(s)}” on your website`} size="sm" />
                  <span className="hidden text-[0.68rem] text-muted sm:block">{shown ? "Shown" : "Hidden"}</span>
                </div>
                <Menu
                  label={`More actions for ${titleOf(s)}`}
                  items={[
                    { label: "Edit", icon: <Pencil className="size-4" />, onSelect: () => setEditId(s.id) },
                    { label: "Duplicate", icon: <Copy className="size-4" />, onSelect: () => void duplicate(s) },
                    { label: "Delete", icon: <Trash2 className="size-4" />, danger: true, onSelect: () => setDeleting(s) },
                  ]}
                />
              </div>
            );
          }}
        />
      )}

      <AddSectionDialog open={adding} onClose={() => setAdding(false)} onPick={add} />

      <SidePanel
        open={!!editId}
        onClose={closePanel}
        title={editing ? titleOf(editing) : "Edit section"}
        subtitle={editing ? sectionMeta(editing.type).label : undefined}
        dirty={dirty}
        width="lg"
        footer={(requestClose) => (
          <>
            <Button variant="secondary" onClick={requestClose}>{dirty ? "Cancel" : "Close"}</Button>
            <Button type="submit" form={formId} loading={saving} disabled={!editing}>Save changes</Button>
          </>
        )}
      >
        {editing ? <SectionForm key={editing.id} section={editing} ctx={{ formId, setDirty, setSaving, close: closePanel }} onSaved={onChanged} /> : <p className="py-10 text-center text-sm text-muted">Loading…</p>}
      </SidePanel>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title="Delete this section?"
        message={`“${deleting ? titleOf(deleting) : ""}” will be removed from this page for good, along with its settings. Your photos stay in the Media Library. This can't be undone. If you only want to hide it for now, use the switch instead.`}
        confirmLabel="Yes, delete the section"
      />
    </section>
  );
}
