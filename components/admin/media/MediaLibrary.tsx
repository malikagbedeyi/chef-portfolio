"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, FolderOpen, Loader2, Search, TriangleAlert, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { MediaThumb } from "@/components/ui/MediaImage";
import { Segmented } from "@/components/ui/Segmented";
import { Select } from "@/components/ui/Select";
import type { LibraryItem } from "@/components/ui/MediaPicker";
import { MediaDetailsPanel } from "@/components/admin/media/MediaDetailsPanel";
import { UploadQueueList, useUploadQueue } from "@/components/admin/media/UploadQueue";
import { ACCEPT_ATTR } from "@/lib/media-types";
import { cn } from "@/lib/cn";

type Kind = "ALL" | "IMAGE" | "VIDEO";
const PAGE = 48;

type Props = {
  initialItems: LibraryItem[];
  initialTotal: number;
  tags: string[];
  /** True when Cloudinary isn't connected yet (uploads are saved on this computer) */
  localMode: boolean;
  /** Open this file's panel straight away (from "?open=…") */
  initialOpenId?: string | null;
};

export function MediaLibrary({ initialItems, initialTotal, tags: initialTags, localMode, initialOpenId = null }: Props) {
  const [items, setItems] = useState(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [tags, setTags] = useState(initialTags);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<Kind>("ALL");
  const [tag, setTag] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(initialOpenId);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const filtersActive = !!q.trim() || kind !== "ALL" || !!tag;
  const filtersRef = useRef(filtersActive);
  useEffect(() => {
    filtersRef.current = filtersActive;
  });

  const load = useCallback(
    async (skip: number) => {
      const mine = ++request.current;
      setLoading(true);
      setError(null);
      try {
        const sp = new URLSearchParams({ take: String(PAGE), skip: String(skip) });
        if (q.trim()) sp.set("q", q.trim());
        if (kind !== "ALL") sp.set("kind", kind);
        if (tag) sp.set("tag", tag);
        const res = await fetch(`/api/admin/media?${sp}`);
        if (!res.ok) throw new Error();
        const json = (await res.json()) as { items: LibraryItem[]; total: number };
        if (mine !== request.current) return;
        setItems((prev) => {
          if (!skip) return json.items;
          const have = new Set(prev.map((p) => p.id));
          return [...prev, ...json.items.filter((i) => !have.has(i.id))];
        });
        setTotal(json.total);
      } catch {
        if (mine === request.current) setError("We couldn't load your library. Please check your connection and try again.");
      } finally {
        if (mine === request.current) setLoading(false);
      }
    },
    [q, kind, tag],
  );

  // Reload from the start whenever a filter changes (not on first show: the server already sent page one).
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => void load(0), q ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  function clearFilters() {
    setQ("");
    setKind("ALL");
    setTag("");
  }

  const queue = useUploadQueue({
    onUploaded: (media, file) => {
      // New files go to the top. While a filter is on we wait and reload at the end instead.
      if (filtersRef.current) return;
      setItems((prev) => (prev.some((p) => p.id === media.id) ? prev : [{ ...media, tags: [], bytes: file.size, createdAt: new Date().toISOString() }, ...prev]));
      setTotal((t) => t + 1);
    },
  });

  async function upload(files: File[]) {
    if (files.length === 0) return;
    const done = await queue.add(files);
    if (done.length > 0) {
      toast.success(done.length === 1 ? "Uploaded. Add a description so everyone can enjoy it." : `${done.length} files uploaded. Add a description to each one.`);
      if (filtersRef.current) clearFilters();
    }
  }

  const selected = useMemo(() => items.find((i) => i.id === selectedId) ?? null, [items, selectedId]);
  const allTags = useMemo(() => [...new Set([...tags, ...items.flatMap((i) => i.tags)])].sort(), [tags, items]);

  function changeItem(next: LibraryItem) {
    setItems((prev) => prev.map((i) => (i.id === next.id ? next : i)));
    setTags((prev) => [...new Set([...prev, ...next.tags])]);
  }

  const dropProps = {
    onDragOver: (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      void upload(Array.from(e.dataTransfer.files));
    },
  };

  const empty = items.length === 0 && !loading && !error;

  return (
    <div {...dropProps}>
      {localMode && (
        <div role="status" className="mb-5 flex items-start gap-2.5 rounded-theme border border-amber-300 bg-amber-50 px-4 py-3 text-[0.92rem] text-amber-900">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>Uploads are being saved on this computer. Connect Cloudinary before going live.</p>
        </div>
      )}

      <div
        className={cn(
          "mb-5 flex flex-col items-center gap-3 rounded-theme-lg border-2 border-dashed px-5 py-6 text-center transition sm:flex-row sm:text-left",
          dragging ? "border-primary bg-primary-soft" : "border-border-strong/40 bg-surface",
        )}
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><UploadCloud className="size-6" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{dragging ? "Drop your files to upload them" : "Drag photos and videos here"}</p>
          <p className="text-[0.84rem] text-muted">You can add many at once. Photos up to 15 MB, videos up to 200 MB.</p>
        </div>
        <Button onClick={() => fileRef.current?.click()}>
          <UploadCloud className="size-4" /> Choose files
        </Button>
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          accept={ACCEPT_ATTR}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            void upload(files);
          }}
        />
      </div>

      <UploadQueueList jobs={queue.jobs} onDismiss={queue.dismiss} className="mb-5" />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by description, tag or credit…" className="pl-9" aria-label="Search your library" />
        </div>
        <Segmented
          value={kind}
          onChange={setKind}
          label="Show"
          options={[
            { value: "ALL", label: "All" },
            { value: "IMAGE", label: "Photos" },
            { value: "VIDEO", label: "Videos" },
          ]}
        />
        {allTags.length > 0 && (
          <div className="w-44">
            <Select
              aria-label="Filter by tag"
              value={tag}
              onChange={setTag}
              options={[{ value: "", label: "All tags" }, ...allTags.map((t) => ({ value: t, label: t }))]}
            />
          </div>
        )}
        {filtersActive && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>Clear filters</Button>
        )}
        <p className="ml-auto text-sm text-muted" aria-live="polite">
          {total} {total === 1 ? "file" : "files"}
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-theme border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-800">
          {error} <Button variant="secondary" size="sm" className="ml-2" onClick={() => void load(0)}>Try again</Button>
        </div>
      )}

      {empty &&
        (filtersActive ? (
          <EmptyState icon={<Search className="size-6" />} title="Nothing matches" text="Try a different word, or clear the filters." action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>} />
        ) : (
          <EmptyState
            icon={<FolderOpen className="size-6" />}
            title="Your library is empty"
            text="Upload your first photo or video. You can then use it anywhere on your website."
            action={<Button onClick={() => fileRef.current?.click()}><UploadCloud className="size-4" /> Choose files</Button>}
          />
        ))}

      {items.length > 0 && (
        <ul className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5", loading && "opacity-60")}>
          {items.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => setSelectedId(m.id)}
                className="group block w-full overflow-hidden rounded-theme border border-border bg-surface text-left transition hover:-translate-y-0.5 hover:border-border-strong/60 hover:shadow-md"
              >
                <div className="relative">
                  <MediaThumb media={m} className="aspect-[4/3] w-full rounded-none" sizes="(max-width: 640px) 45vw, 240px" />
                  {!m.alt.trim() && (
                    <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[0.7rem] font-semibold text-amber-900 shadow">
                      <AlertTriangle className="size-3" aria-hidden /> No description yet
                    </span>
                  )}
                </div>
                <span className="block truncate px-2.5 py-2 text-[0.82rem] text-muted">{m.alt.trim() || (m.kind === "VIDEO" ? "Untitled video" : "Untitled photo")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {loading && items.length === 0 && <div className="flex justify-center py-12 text-muted"><Loader2 className="size-6 animate-spin" aria-label="Loading" /></div>}
      {!error && items.length > 0 && items.length < total && (
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" onClick={() => void load(items.length)} loading={loading}>Show more</Button>
        </div>
      )}

      <MediaDetailsPanel
        item={selected}
        onClose={() => setSelectedId(null)}
        onChange={changeItem}
        onDeleted={(id) => {
          setItems((prev) => prev.filter((i) => i.id !== id));
          setTotal((t) => Math.max(0, t - 1));
          setSelectedId(null);
        }}
        tagSuggestions={allTags}
      />
    </div>
  );
}
