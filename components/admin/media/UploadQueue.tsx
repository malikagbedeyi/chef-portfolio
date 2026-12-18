"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Film, ImageIcon, X } from "lucide-react";
import { classifyFile, formatBytes } from "@/lib/media-types";
import { uploadFile } from "@/lib/upload-client";
import type { MediaView } from "@/lib/media";
import { cn } from "@/lib/cn";

export type UploadJob = {
  key: string;
  name: string;
  size: number;
  kind: "IMAGE" | "VIDEO";
  progress: number;
  status: "waiting" | "uploading" | "saving" | "done" | "error";
  error?: string;
};

type Options = {
  /** Called as soon as each file is saved in the library (not for failed files) */
  onUploaded?: (media: MediaView, file: File) => void;
  /** How many files go up at the same time */
  concurrency?: number;
};

let counter = 0;

/**
 * Uploads many files with a progress bar each. `add(files)` resolves with the files that worked
 * (in the order they were chosen) once the whole batch has finished.
 */
export function useUploadQueue({ onUploaded, concurrency = 3 }: Options = {}) {
  const [jobs, setJobs] = useState<UploadJob[]>([]);
  const onUploadedRef = useRef(onUploaded);
  useEffect(() => {
    onUploadedRef.current = onUploaded;
  });

  const patch = useCallback((key: string, change: Partial<UploadJob>) => {
    setJobs((all) => all.map((j) => (j.key === key ? { ...j, ...change } : j)));
  }, []);

  const dismiss = useCallback((key: string) => setJobs((all) => all.filter((j) => j.key !== key)), []);

  const add = useCallback(
    async (files: File[]): Promise<MediaView[]> => {
      if (files.length === 0) return [];
      const entries = files.map((file) => {
        const c = classifyFile(file);
        const job: UploadJob = {
          key: `u${++counter}`,
          name: file.name,
          size: file.size,
          kind: c.ok ? c.kind : "IMAGE",
          progress: 0,
          status: c.ok ? "waiting" : "error",
          error: c.ok ? undefined : c.error,
        };
        return { file, job, valid: c.ok };
      });
      setJobs((all) => [...all, ...entries.map((e) => e.job)]);

      const results: (MediaView | null)[] = entries.map(() => null);
      const queue = entries.map((e, i) => ({ ...e, i })).filter((e) => e.valid);
      let next = 0;
      const worker = async () => {
        while (next < queue.length) {
          const entry = queue[next++]!;
          const { key } = entry.job;
          patch(key, { status: "uploading", progress: 0 });
          try {
            const media = await uploadFile(entry.file, {
              onProgress: (pct) => patch(key, { progress: pct, status: pct >= 100 ? "saving" : "uploading" }),
            });
            results[entry.i] = media;
            patch(key, { status: "done", progress: 100 });
            onUploadedRef.current?.(media, entry.file);
          } catch (e) {
            patch(key, { status: "error", error: e instanceof Error ? e.message : "The upload failed. Please try again." });
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, worker));

      // Finished files fade out after a moment; problems stay until dismissed.
      const doneKeys = new Set(entries.filter((e) => e.valid).map((e) => e.job.key));
      setTimeout(() => setJobs((all) => all.filter((j) => !(doneKeys.has(j.key) && j.status === "done"))), 3500);
      return results.filter((m): m is MediaView => m !== null);
    },
    [concurrency, patch],
  );

  const busy = jobs.some((j) => j.status === "waiting" || j.status === "uploading" || j.status === "saving");
  return { jobs, add, dismiss, busy };
}

const STATUS_TEXT: Record<UploadJob["status"], string> = {
  waiting: "Waiting…",
  uploading: "Uploading…",
  saving: "Saving…",
  done: "Done",
  error: "",
};

/** The list of files being uploaded, with a progress bar for each. */
export function UploadQueueList({ jobs, onDismiss, className }: { jobs: UploadJob[]; onDismiss: (key: string) => void; className?: string }) {
  if (jobs.length === 0) return null;
  return (
    <ul className={cn("flex flex-col gap-2", className)} aria-label="Files being uploaded" aria-live="polite">
      {jobs.map((j) => {
        const Icon = j.kind === "VIDEO" ? Film : ImageIcon;
        return (
          <li key={j.key} className={cn("rounded-theme border bg-surface px-3.5 py-2.5", j.status === "error" ? "border-red-300" : "border-border")}>
            <div className="flex items-center gap-3">
              <Icon className="size-4 shrink-0 text-muted" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{j.name}</p>
                {j.status === "error" ? (
                  <p role="alert" className="mt-0.5 flex items-start gap-1.5 text-[0.82rem] text-red-700">
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {j.error}
                  </p>
                ) : (
                  <>
                    <div
                      role="progressbar"
                      aria-label={`Uploading ${j.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={j.progress}
                      className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border"
                    >
                      <div
                        className={cn("h-full rounded-full transition-[width] duration-200", j.status === "done" ? "bg-emerald-600" : "bg-primary", j.status === "saving" && "animate-pulse")}
                        style={{ width: `${j.progress}%` }}
                      />
                    </div>
                  </>
                )}
              </div>
              {j.status !== "error" && (
                <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
                  {j.status === "done" && <CheckCircle2 className="size-4 text-emerald-600" aria-hidden />}
                  {j.status === "uploading" ? `${j.progress}%` : STATUS_TEXT[j.status]}
                  <span className="hidden sm:inline">· {formatBytes(j.size)}</span>
                </span>
              )}
              {(j.status === "error" || j.status === "done") && (
                <button type="button" onClick={() => onDismiss(j.key)} aria-label={`Dismiss ${j.name}`} className="rounded-full p-1 text-muted hover:bg-border/60 hover:text-text">
                  <X className="size-4" />
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
