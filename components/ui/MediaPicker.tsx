"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Search, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Segmented } from "@/components/ui/Segmented";
import { MediaThumb } from "@/components/ui/MediaImage";
import { ACCEPT_ATTR } from "@/lib/media-types";
import { uploadFile } from "@/lib/upload-client";
import type { MediaView } from "@/lib/media";
import { cn } from "@/lib/cn";

export type LibraryItem = MediaView & { tags: string[]; bytes: number | null; createdAt: string };

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (m: MediaView) => void;
  accept?: ("IMAGE" | "VIDEO")[];
  selectedId?: string | null;
  title?: string;
};

/** Choose a photo or video from the Media Library, or upload a new one. */
export function MediaPicker({ open, onClose, onSelect, accept = ["IMAGE", "VIDEO"], selectedId, title = "Choose a photo or video" }: Props) {
  const only = accept.length === 1 ? accept[0] : null;
  const [kind, setKind] = useState<"ALL" | "IMAGE" | "VIDEO">(only ?? "ALL");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(
    async (skip = 0) => {
      setLoading(true);
      setError(null);
      try {
        const sp = new URLSearchParams({ take: "48", skip: String(skip) });
        if (q.trim()) sp.set("q", q.trim());
        const k = only ?? (kind === "ALL" ? null : kind);
        if (k) sp.set("kind", k);
        const res = await fetch(`/api/admin/media?${sp}`);
        if (!res.ok) throw new Error();
        const json = (await res.json()) as { items: LibraryItem[]; total: number };
        setItems((prev) => (skip ? [...prev, ...json.items] : json.items));
        setTotal(json.total);
      } catch {
        setError("We couldn't load your library. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [q, kind, only],
  );

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => void load(0), q ? 250 : 0);
    return () => clearTimeout(t);
  }, [open, load, q]);

  async function handleFiles(files: FileList | File[]) {
    const f = Array.from(files)[0];
    if (!f) return;
    setProgress(0);
    try {
      const media = await uploadFile(f, { onProgress: setProgress });
      if (!accept.includes(media.kind)) {
        toast.error(accept[0] === "IMAGE" ? "Please choose a photo here, not a video." : "Please choose a video here, not a photo.");
        void load(0);
      } else {
        toast.success("Uploaded.");
        onSelect(media);
        onClose();
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "The upload failed.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title={title} size="lg" className="sm:max-w-4xl">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your library…" className="pl-9" aria-label="Search your library" />
          </div>
          {!only && (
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
          )}
          <Button onClick={() => fileRef.current?.click()} loading={progress !== null}>
            <UploadCloud className="size-4" /> {progress !== null ? `Uploading ${progress}%` : "Upload new"}
          </Button>
          <input ref={fileRef} type="file" hidden accept={ACCEPT_ATTR} onChange={(e) => e.target.files && void handleFiles(e.target.files)} />
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); void handleFiles(e.dataTransfer.files); }}
          className={cn("rounded-theme border-2 border-dashed p-3 transition", drag ? "border-primary bg-primary-soft" : "border-transparent")}
        >
          {error && <p className="py-10 text-center text-sm text-red-700">{error}</p>}
          {!error && items.length === 0 && !loading && (
            <div className="flex flex-col items-center gap-2 py-12 text-center text-muted">
              <ImagePlus className="size-8" />
              <p className="text-sm">{q ? "Nothing matches your search." : "Your library is empty. Drag a file here or press “Upload new”."}</p>
            </div>
          )}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => { onSelect(m); onClose(); }}
                  className={cn(
                    "group block w-full overflow-hidden rounded-theme border bg-surface text-left transition hover:-translate-y-0.5 hover:shadow-md",
                    selectedId === m.id ? "border-primary ring-2 ring-primary/30" : "border-border",
                  )}
                >
                  <MediaThumb media={m} className="aspect-[4/3] w-full rounded-none" sizes="(max-width: 640px) 45vw, 220px" />
                  <span className="block truncate px-2.5 py-1.5 text-xs text-muted">{m.alt || "No description yet"}</span>
                </button>
              </li>
            ))}
          </ul>
          {loading && <div className="flex justify-center py-6 text-muted"><Loader2 className="size-5 animate-spin" aria-label="Loading" /></div>}
          {!loading && items.length < total && (
            <div className="mt-4 flex justify-center"><Button variant="secondary" onClick={() => void load(items.length)}>Show more</Button></div>
          )}
        </div>
      </div>
    </Dialog>
  );
}
