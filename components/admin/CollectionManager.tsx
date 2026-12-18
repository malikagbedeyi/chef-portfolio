"use client";

import { useCallback, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { FormProvider, type UseFormReturn, type FieldValues } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { MediaThumb } from "@/components/ui/MediaImage";
import { Menu } from "@/components/ui/Menu";
import { SidePanel } from "@/components/ui/SidePanel";
import { SortableList } from "@/components/ui/SortableList";
import { Switch } from "@/components/ui/Switch";
import { notify } from "@/lib/use-action-form";
import { deleteItem, duplicateItem, reorderItems, setItemVisible } from "@/server/actions/collection";
import type { EntityKey } from "@/server/collections";
import type { MediaView } from "@/lib/media";
import { cn } from "@/lib/cn";

/** Handed to the edit form shown in the side panel. */
export type PanelContext = {
  /** Put this on the <form id=…> so the panel's Save button can submit it. */
  formId: string;
  setDirty: (dirty: boolean) => void;
  setSaving: (saving: boolean) => void;
  /** Close the panel (call after a successful save if you want it to close) */
  close: () => void;
};

/** Handed to the "Add new" dialog form. */
export type CreateContext = {
  formId: string;
  setSaving: (saving: boolean) => void;
  /** Call with the new item's id: the dialog closes and the side panel opens on it. */
  created: (id: string) => void;
  close: () => void;
};

type Props<T> = {
  entity: EntityKey;
  items: T[];
  getId: (item: T) => string;
  getTitle: (item: T) => string;
  getSubtitle?: (item: T) => string | null | undefined;
  getThumb?: (item: T) => MediaView | null;
  getVisible?: (item: T) => boolean;
  renderBadges?: (item: T) => ReactNode;
  /** Plain words: "question", "dish" */
  singular: string;
  addLabel?: string;
  empty: { title: string; text?: string; icon?: ReactNode };
  /** The edit form (opens in the side panel). */
  renderEdit: (item: T, ctx: PanelContext) => ReactNode;
  panelTitle?: (item: T) => string;
  panelWidth?: "md" | "lg" | "xl";
  /** If given, "Add" opens this small dialog first, and then continues in the side panel. */
  renderCreate?: (ctx: CreateContext) => ReactNode;
  createTitle?: string;
  createDescription?: string;
  createSubmitLabel?: string;
  canDuplicate?: boolean;
  /** Turn drag-to-reorder off (e.g. while filtering) */
  reorderDisabled?: boolean;
  /** Extra toolbar content next to the Add button */
  toolbar?: ReactNode;
  /** Called after reorder so related views can react */
  onChanged?: () => void;
  /** Open this item's panel on first render (e.g. ?edit=ID) */
  initialEditId?: string | null;
  /** Replace the default "will be removed from your website for good" sentence in the delete confirmation */
  deleteMessage?: (item: T) => string;
};

/**
 * The standard dashboard list: thumbnails, drag handles, show/hide switches and a "…" menu.
 * Editing opens a full-height side panel; "Add" opens a small centred dialog and then continues in the panel.
 */
export function CollectionManager<T>({
  entity,
  items,
  getId,
  getTitle,
  getSubtitle,
  getThumb,
  getVisible,
  renderBadges,
  singular,
  addLabel,
  empty,
  renderEdit,
  panelTitle,
  panelWidth = "md",
  renderCreate,
  createTitle,
  createDescription,
  createSubmitLabel = "Add and continue",
  canDuplicate = true,
  reorderDisabled,
  toolbar,
  onChanged,
  initialEditId = null,
  deleteMessage,
}: Props<T>) {
  const router = useRouter();
  const [editId, setEditId] = useState<string | null>(initialEditId);
  const [creating, setCreating] = useState(false);
  const [createSaving, setCreateSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const baseId = useId();
  const formId = `${baseId}-edit`;
  const createFormId = `${baseId}-create`;

  const editing = useMemo(() => (editId ? items.find((i) => getId(i) === editId) ?? null : null), [editId, items, getId]);
  const isShown = (item: T) => visible[getId(item)] ?? (getVisible ? getVisible(item) : true);

  const closePanel = useCallback(() => {
    setEditId(null);
    setDirty(false);
    setSaving(false);
  }, []);

  async function toggle(item: T, value: boolean) {
    const id = getId(item);
    setVisible((v) => ({ ...v, [id]: value }));
    const res = notify(await setItemVisible({ entity, id, value }));
    if (!res.ok) setVisible((v) => ({ ...v, [id]: !value }));
    else {
      setVisible((v) => {
        const { [id]: _drop, ...rest } = v;
        void _drop;
        return rest;
      });
      router.refresh();
    }
  }

  async function duplicate(item: T) {
    const res = notify(await duplicateItem({ entity, id: getId(item) }));
    if (res.ok) {
      router.refresh();
      if (res.data?.id) setEditId(res.data.id);
    }
  }

  async function remove() {
    if (!deleting) return;
    const res = notify(await deleteItem({ entity, id: getId(deleting) }));
    if (res.ok) {
      setDeleting(null);
      if (editId === getId(deleting)) closePanel();
      router.refresh();
    }
  }

  async function reorder(ids: string[]) {
    const res = notify(await reorderItems({ entity, ids }));
    if (res.ok) {
      onChanged?.();
      router.refresh();
    }
    return res.ok;
  }

  const addButton = (
    <Button onClick={() => (renderCreate ? setCreating(true) : void 0)} disabled={!renderCreate}>
      <Plus className="size-4" /> {addLabel ?? `Add a ${singular}`}
    </Button>
  );

  return (
    <div>
      {(items.length > 0 || toolbar) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
          {renderCreate && addButton}
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState icon={empty.icon} title={empty.title} text={empty.text} action={renderCreate ? addButton : undefined} />
      ) : (
        <SortableList
          items={items}
          getId={getId}
          disabled={reorderDisabled}
          label={`Your ${singular}s`}
          onReorder={(ids) => reorder(ids)}
          renderItem={(item, { handle }) => {
            const shown = isShown(item);
            const thumb = getThumb?.(item);
            return (
              <div
                className={cn(
                  "flex items-center gap-2 rounded-theme border border-border bg-surface p-2.5 pr-3 shadow-[0_1px_0_rgba(0,0,0,0.02)] transition hover:border-border-strong/60 sm:gap-3",
                  !shown && "bg-surface/60",
                )}
              >
                {handle}
                <button type="button" onClick={() => setEditId(getId(item))} className="flex min-w-0 flex-1 items-center gap-3 rounded-theme-sm text-left">
                  {getThumb && <MediaThumb media={thumb ?? null} className={cn("size-14 sm:size-16", !shown && "opacity-50")} />}
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-[0.98rem] font-semibold", !shown && "text-muted")}>{getTitle(item)}</span>
                    {getSubtitle?.(item) && <span className="mt-0.5 block truncate text-[0.84rem] text-muted">{getSubtitle(item)}</span>}
                    {renderBadges && <span className="mt-1.5 flex flex-wrap gap-1.5">{renderBadges(item)}</span>}
                  </span>
                </button>
                {getVisible && (
                  <div className="flex flex-col items-center gap-0.5" title={shown ? "Showing on your website" : "Hidden from your website"}>
                    <Switch checked={shown} onChange={(v) => void toggle(item, v)} label={`Show “${getTitle(item)}” on your website`} size="sm" />
                    <span className="hidden text-[0.68rem] text-muted sm:block">{shown ? "Shown" : "Hidden"}</span>
                  </div>
                )}
                <Menu
                  label={`More actions for ${getTitle(item)}`}
                  items={[
                    { label: "Edit", icon: <Pencil className="size-4" />, onSelect: () => setEditId(getId(item)) },
                    { label: "Duplicate", icon: <Copy className="size-4" />, hidden: !canDuplicate, onSelect: () => void duplicate(item) },
                    { label: "Delete", icon: <Trash2 className="size-4" />, danger: true, onSelect: () => setDeleting(item) },
                  ]}
                />
              </div>
            );
          }}
        />
      )}

      {/* Add: small dialog first */}
      {renderCreate && (
        <Dialog
          open={creating}
          onClose={() => setCreating(false)}
          title={createTitle ?? `Add a ${singular}`}
          description={createDescription}
          footer={
            <>
              <Button variant="secondary" onClick={() => setCreating(false)}>Cancel</Button>
              <Button type="submit" form={createFormId} loading={createSaving}>{createSubmitLabel}</Button>
            </>
          }
        >
          {creating &&
            renderCreate({
              formId: createFormId,
              setSaving: setCreateSaving,
              close: () => setCreating(false),
              created: (id) => {
                setCreating(false);
                router.refresh();
                setEditId(id);
              },
            })}
        </Dialog>
      )}

      {/* Edit: side panel */}
      <SidePanel
        open={!!editId}
        onClose={closePanel}
        title={editing ? (panelTitle ? panelTitle(editing) : getTitle(editing)) : `Edit ${singular}`}
        dirty={dirty}
        width={panelWidth}
        footer={(requestClose) => (
          <>
            <Button variant="secondary" onClick={requestClose}>{dirty ? "Cancel" : "Close"}</Button>
            <Button type="submit" form={formId} loading={saving} disabled={!editing}>Save changes</Button>
          </>
        )}
      >
        {editing ? (
          renderEdit(editing, { formId, setDirty, setSaving, close: closePanel })
        ) : (
          <p className="py-10 text-center text-sm text-muted">Loading…</p>
        )}
      </SidePanel>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title={`Delete this ${singular}?`}
        message={
          deleting && deleteMessage
            ? deleteMessage(deleting)
            : `“${deleting ? getTitle(deleting) : ""}” will be removed from your website for good. This can't be undone. If you only want to hide it for now, use the switch instead.`
        }
        confirmLabel={`Yes, delete the ${singular}`}
      />
    </div>
  );
}

/**
 * Wrap the fields of an edit form with this. It connects the form to the panel:
 * the Save button in the panel footer submits it, and unsaved changes trigger the "leave without saving?" warning.
 */
export function ItemForm<V extends FieldValues>({
  form,
  submit,
  saving,
  ctx,
  children,
  className,
}: {
  form: UseFormReturn<V, unknown, never> | UseFormReturn<V>;
  submit: (e?: React.BaseSyntheticEvent) => void;
  saving: boolean;
  ctx: { formId: string; setDirty: (d: boolean) => void; setSaving: (s: boolean) => void };
  children: ReactNode;
  className?: string;
}) {
  const dirty = form.formState.isDirty;
  const { setDirty, setSaving } = ctx;
  // Keep the panel in sync with the form (cheap, runs on change only)
  useSyncPanel(dirty, saving, setDirty, setSaving);
  return (
    <FormProvider {...(form as unknown as UseFormReturn<FieldValues>)}>
      <form id={ctx.formId} onSubmit={submit} noValidate className={cn("flex flex-col gap-5", className)}>
        {children}
      </form>
    </FormProvider>
  );
}

function useSyncPanel(dirty: boolean, saving: boolean, setDirty: (d: boolean) => void, setSaving: (s: boolean) => void) {
  useEffect(() => setDirty(dirty), [dirty, setDirty]);
  useEffect(() => setSaving(saving), [saving, setSaving]);
}
