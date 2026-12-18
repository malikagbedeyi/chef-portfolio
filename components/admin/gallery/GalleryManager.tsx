"use client";

import { useMemo, useRef, useState, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, Check, CheckSquare, EyeOff, Eye, FolderOpen, Images, Plus, Star, StarOff, Trash2, UploadCloud, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { MediaThumb } from "@/components/ui/MediaImage";
import { MediaPicker } from "@/components/ui/MediaPicker";
import { Select } from "@/components/ui/Select";
import { SortableList } from "@/components/ui/SortableList";
import { Switch } from "@/components/ui/Switch";
import { Tabs } from "@/components/ui/Tabs";
import { UploadQueueList, useUploadQueue } from "@/components/admin/media/UploadQueue";
import { GalleryItemPanel, type GalleryRow } from "@/components/admin/gallery/GalleryItemPanel";
import { CategoryManager, type CategoryRow } from "@/components/admin/gallery/CategoryManager";
import { ACCEPT_ATTR } from "@/lib/media-types";
import { notify } from "@/lib/use-action-form";
import type { BulkUpdateGalleryInput } from "@/lib/validators/gallery";
import { reorderItems } from "@/server/actions/collection";
import { bulkDeleteGalleryItems, bulkUpdateGalleryItems, createGalleryItems } from "@/server/actions/gallery";
import { cn } from "@/lib/cn";

type Filter = "all" | "none" | string;
type Flags = Partial<Pick<GalleryRow, "isFeatured" | "isVisible">>;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function GalleryManager({ items: serverItems, categories }: { items: GalleryRow[]; categories: CategoryRow[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"photos" | "categories">("photos");
  const [filter, setFilter] = useState<Filter>("all");
  const [editId, setEditId] = useState<string | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [flags, setFlags] = useState<Record<string, Flags>>({});
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [prevItems, setPrevItems] = useState(serverItems);
  const [askDelete, setAskDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [library, setLibrary] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const queue = useUploadQueue();

  // New data from the server replaces the optimistic changes.
  if (serverItems !== prevItems) {
    setPrevItems(serverItems);
    setFlags({});
    setGone(new Set());
  }
  const items = useMemo(() => serverItems.filter((i) => !gone.has(i.id)), [serverItems, gone]);

  const activeFilter: Filter = filter !== "all" && filter !== "none" && !categories.some((c) => c.id === filter) ? "all" : filter;
  const categoryName = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const eff = (i: GalleryRow): GalleryRow => ({ ...i, ...flags[i.id] });
  const visibleItems = useMemo(
    () => items.filter((i) => (activeFilter === "all" ? true : activeFilter === "none" ? !i.categoryId : i.categoryId === activeFilter)),
    [items, activeFilter],
  );
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const i of items) m.set(i.categoryId ?? "none", (m.get(i.categoryId ?? "none") ?? 0) + 1);
    return m;
  }, [items]);
  const pickedIds = useMemo(() => items.filter((i) => picked.has(i.id)).map((i) => i.id), [items, picked]);
  const editing = editId ? items.find((i) => i.id === editId) ?? null : null;
  const newItemCategory = activeFilter === "all" || activeFilter === "none" ? null : activeFilter;
  const reorderOff = activeFilter !== "all" || selecting;

  async function addMedia(mediaIds: string[]) {
    if (mediaIds.length === 0) return;
    const res = notify(await createGalleryItems({ mediaIds, categoryId: newItemCategory }));
    if (res.ok) router.refresh();
  }

  async function addFiles(files: File[]) {
    if (files.length === 0) return;
    const done = await queue.add(files);
    await addMedia(done.map((m) => m.id));
  }

  async function toggleFlag(item: GalleryRow, change: Flags) {
    setFlags((f) => ({ ...f, [item.id]: { ...f[item.id], ...change } }));
    const res = notify(await bulkUpdateGalleryItems({ ids: [item.id], ...change }));
    if (res.ok) router.refresh();
    else
      setFlags((f) => {
        const { [item.id]: mine, ...rest } = f;
        if (!mine) return f;
        const reverted = { ...mine };
        for (const k of Object.keys(change) as (keyof Flags)[]) delete reverted[k];
        return { ...rest, [item.id]: reverted };
      });
  }

  async function bulk(change: Omit<BulkUpdateGalleryInput, "ids">) {
    setBusy(true);
    try {
      const res = notify(await bulkUpdateGalleryItems({ ids: pickedIds, ...change }));
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function bulkDelete() {
    const res = notify(await bulkDeleteGalleryItems({ ids: pickedIds }));
    if (res.ok) {
      setGone((g) => new Set([...g, ...pickedIds]));
      setAskDelete(false);
      setPicked(new Set());
      setSelecting(false);
      router.refresh();
    } else setAskDelete(false);
  }

  async function reorder(ids: string[]) {
    const res = notify(await reorderItems({ entity: "galleryItem", ids }));
    if (res.ok) router.refresh();
    return res.ok;
  }

  function stopSelecting() {
    setSelecting(false);
    setPicked(new Set());
  }

  function togglePick(id: string) {
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  const dropProps = {
    onDragOver: (e: DragEvent) => {
      if (!e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: (e: DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
      void addFiles(Array.from(e.dataTransfer.files));
    },
  };

  const addButtons = (
    <>
      <Button onClick={() => fileRef.current?.click()} loading={queue.busy}>
        <UploadCloud className="size-4" /> Add photos &amp; videos
      </Button>
      <Button variant="secondary" onClick={() => setLibrary(true)}>
        <FolderOpen className="size-4" /> Add from library
      </Button>
    </>
  );

  return (
    <div>
      <Tabs
        className="mb-6"
        label="Gallery sections"
        value={tab}
        onChange={(v) => setTab(v as "photos" | "categories")}
        tabs={[
          { value: "photos", label: "Photos & videos", badge: items.length },
          { value: "categories", label: "Categories", badge: categories.length },
        ]}
      />

      {tab === "categories" ? (
        <div role="tabpanel" id="panel-categories" aria-labelledby="tab-categories">
          <CategoryManager categories={categories} />
        </div>
      ) : (
        <div role="tabpanel" id="panel-photos" aria-labelledby="tab-photos" {...dropProps} className={cn("relative rounded-theme-lg", dragging && "outline-dashed outline-2 outline-offset-4 outline-primary")}>
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            accept={ACCEPT_ATTR}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              void addFiles(files);
            }}
          />

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">{addButtons}</div>
            {items.length > 0 && (
              <Button variant={selecting ? "primary" : "secondary"} onClick={() => (selecting ? stopSelecting() : setSelecting(true))} aria-pressed={selecting}>
                <CheckSquare className="size-4" /> {selecting ? "Done selecting" : "Select several"}
              </Button>
            )}
          </div>

          <UploadQueueList jobs={queue.jobs} onDismiss={queue.dismiss} className="mb-4" />

          {items.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Show category">
              <Chip active={activeFilter === "all"} onClick={() => setFilter("all")} count={items.length}>All</Chip>
              {categories.map((c) => (
                <Chip key={c.id} active={activeFilter === c.id} onClick={() => setFilter(c.id)} count={counts.get(c.id) ?? 0}>
                  {c.name}
                </Chip>
              ))}
              {categories.length > 0 && (
                <Chip active={activeFilter === "none"} onClick={() => setFilter("none")} count={counts.get("none") ?? 0}>No category</Chip>
              )}
              {categories.length === 0 && (
                <button type="button" onClick={() => setTab("categories")} className="text-sm text-primary underline-offset-2 hover:underline">
                  <Plus className="mr-0.5 inline size-3.5" aria-hidden />Add categories
                </button>
              )}
            </div>
          )}

          {items.length > 1 && activeFilter !== "all" && (
            <p className="mb-4 rounded-theme-sm bg-border/50 px-3 py-2 text-[0.84rem] text-muted">
              Dragging to change the order is off while you&apos;re looking at one category. Choose “All” to put your pictures in a new order.
            </p>
          )}

          {items.length === 0 ? (
            <EmptyState
              icon={<Images className="size-6" />}
              title="Your gallery is empty"
              text="Add your best photos and videos. You can pick many files at once, or choose ones you've already uploaded."
              action={<div className="flex flex-wrap justify-center gap-2">{addButtons}</div>}
            />
          ) : visibleItems.length === 0 ? (
            <EmptyState
              icon={<Images className="size-6" />}
              title="Nothing in this category yet"
              text="Add pictures here, or move existing ones into it using “Select several”."
              action={<div className="flex flex-wrap justify-center gap-2">{addButtons}</div>}
            />
          ) : (
            <SortableList
              layout="grid"
              items={visibleItems}
              getId={(i) => i.id}
              disabled={reorderOff}
              label="Your gallery"
              gap="gap-3"
              className="grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
              onReorder={(ids) => reorder(ids)}
              renderItem={(raw, { handle }) => {
                const item = eff(raw);
                const isPicked = picked.has(item.id);
                const title = item.title || "Untitled";
                return (
                  <div
                    className={cn(
                      "overflow-hidden rounded-theme border bg-surface transition",
                      isPicked ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-border-strong/60",
                    )}
                  >
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => (selecting ? togglePick(item.id) : setEditId(item.id))}
                        aria-label={selecting ? `${isPicked ? "Unselect" : "Select"} ${title}` : `Edit ${title}`}
                        aria-pressed={selecting ? isPicked : undefined}
                        className="block w-full"
                      >
                        <MediaThumb media={item.media} className={cn("aspect-square w-full rounded-none", !item.isVisible && "opacity-50")} sizes="(max-width: 640px) 45vw, 240px" />
                      </button>
                      <div className="absolute left-1.5 top-1.5">
                        {selecting ? (
                          <span
                            aria-hidden
                            className={cn("grid size-7 place-items-center rounded-md border-2 shadow", isPicked ? "border-primary bg-primary text-on-primary" : "border-white bg-black/30 text-transparent")}
                          >
                            <Check className="size-4" />
                          </span>
                        ) : (
                          handle
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void toggleFlag(raw, { isFeatured: !item.isFeatured })}
                        aria-pressed={item.isFeatured}
                        aria-label={item.isFeatured ? `Remove “${title}” from featured` : `Mark “${title}” as featured`}
                        title={item.isFeatured ? "Featured. Click to remove" : "Mark as featured"}
                        className={cn(
                          "absolute right-1.5 top-1.5 grid size-8 place-items-center rounded-full shadow transition",
                          item.isFeatured ? "bg-amber-400 text-amber-950" : "bg-surface/90 text-muted hover:text-amber-600",
                        )}
                      >
                        <Star className={cn("size-4", item.isFeatured && "fill-current")} />
                      </button>
                      <div className="pointer-events-none absolute bottom-1.5 left-1.5 flex flex-wrap gap-1">
                        {!item.isVisible && <Badge className="bg-surface/95">Hidden</Badge>}
                        {!item.media.alt.trim() && (
                          <Badge tone="amber" className="gap-1"><AlertTriangle className="size-3" aria-hidden />No description</Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-2.5">
                      <button
                        type="button"
                        onClick={() => (selecting ? togglePick(item.id) : setEditId(item.id))}
                        className="min-w-0 flex-1 text-left"
                        tabIndex={-1}
                      >
                        <span className={cn("block truncate text-[0.9rem] font-semibold", !item.title && "text-muted", !item.isVisible && "text-muted")}>{title}</span>
                        <span className="block truncate text-xs text-muted">{item.categoryId ? categoryName.get(item.categoryId) ?? "No category" : "No category"}</span>
                      </button>
                      <Switch checked={item.isVisible} onChange={(v) => void toggleFlag(raw, { isVisible: v })} label={`Show “${title}” on your website`} size="sm" />
                    </div>
                  </div>
                );
              }}
            />
          )}

          {selecting && (
            <div
              role="region"
              aria-label="Actions for the selected pictures"
              className="sticky bottom-3 z-30 mt-5 flex flex-wrap items-center gap-2 rounded-theme-lg border border-border-strong/40 bg-surface p-3 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)]"
            >
              <div className="mr-auto flex items-center gap-2 text-sm">
                <span className="font-semibold" aria-live="polite">{pickedIds.length === 0 ? "Nothing selected" : `${pickedIds.length} selected`}</span>
                <button type="button" className="text-primary underline-offset-2 hover:underline" onClick={() => setPicked(new Set(visibleItems.map((i) => i.id)))}>
                  Select all{activeFilter === "all" ? "" : " here"}
                </button>
                {pickedIds.length > 0 && (
                  <button type="button" className="text-muted underline-offset-2 hover:underline" onClick={() => setPicked(new Set())}>Clear</button>
                )}
              </div>
              <div className="w-44">
                <Select
                  aria-label="Change category"
                  value=""
                  disabled={pickedIds.length === 0 || busy}
                  placeholder="Change category…"
                  onChange={(v) => void bulk({ categoryId: v === "none" ? null : v })}
                  options={[{ value: "none", label: "No category" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
                />
              </div>
              <Button variant="secondary" size="sm" disabled={pickedIds.length === 0 || busy} onClick={() => void bulk({ isVisible: true })}>
                <Eye className="size-4" /> Show
              </Button>
              <Button variant="secondary" size="sm" disabled={pickedIds.length === 0 || busy} onClick={() => void bulk({ isVisible: false })}>
                <EyeOff className="size-4" /> Hide
              </Button>
              <Button variant="secondary" size="sm" disabled={pickedIds.length === 0 || busy} onClick={() => void bulk({ isFeatured: true })}>
                <Star className="size-4" /> Feature
              </Button>
              <Button variant="secondary" size="sm" disabled={pickedIds.length === 0 || busy} onClick={() => void bulk({ isFeatured: false })}>
                <StarOff className="size-4" /> Unfeature
              </Button>
              <Button variant="danger" size="sm" disabled={pickedIds.length === 0 || busy} onClick={() => setAskDelete(true)}>
                <Trash2 className="size-4" /> Delete
              </Button>
              <button type="button" onClick={stopSelecting} aria-label="Stop selecting" className="rounded-full p-1.5 text-muted hover:bg-border/60 hover:text-text">
                <X className="size-5" />
              </button>
            </div>
          )}

          {items.some((i) => !i.media.alt.trim()) && (
            <p className="mt-6 text-[0.84rem] text-muted">
              Some pictures have no description yet. <Link href="/admin/media" className="text-primary underline-offset-2 hover:underline">Add descriptions in the Media Library</Link> so everyone can enjoy your gallery.
            </p>
          )}
        </div>
      )}

      <MediaPicker
        open={library}
        onClose={() => setLibrary(false)}
        onSelect={(m) => void addMedia([m.id])}
        title="Add from your library"
      />

      <GalleryItemPanel
        item={editing}
        categories={categories}
        onClose={() => setEditId(null)}
        onSaved={() => router.refresh()}
        onRemoved={(id) => {
          setGone((g) => new Set([...g, id]));
          setEditId(null);
          router.refresh();
        }}
      />

      <ConfirmDialog
        open={askDelete}
        onClose={() => setAskDelete(false)}
        onConfirm={bulkDelete}
        title={`Delete ${plural(pickedIds.length, "picture", "pictures")} from your gallery?`}
        message={`They will disappear from your gallery page. The files stay in your Media Library, so you can add them back any time. If you only want to hide them for now, use “Hide” instead.`}
        confirmLabel={`Yes, delete ${pickedIds.length === 1 ? "it" : "them"}`}
      />
    </div>
  );
}

function Chip({ active, onClick, count, children }: { active: boolean; onClick: () => void; count: number; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[0.86rem] font-semibold transition",
        active ? "border-primary bg-primary text-on-primary" : "border-border-strong/50 bg-surface text-text-soft hover:border-primary hover:text-primary",
      )}
    >
      {children}
      <span className={cn("text-xs font-normal", active ? "opacity-80" : "text-muted")}>{count}</span>
    </button>
  );
}
