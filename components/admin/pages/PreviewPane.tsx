"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, EyeOff, Monitor, RefreshCw, Smartphone } from "lucide-react";
import { cn } from "@/lib/cn";

type Device = "phone" | "computer";
const COMPUTER_WIDTH = 1280;

/**
 * A browser-style frame around the real page of the website. It reloads whenever `reloadKey` changes
 * (after every save). Unpublished pages show a plain note instead.
 */
export function PreviewPane({ href, published, reloadKey, className }: { href: string; published: boolean; reloadKey: number; className?: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState<Device>("phone");
  const [loading, setLoading] = useState(true);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [nonce, setNonce] = useState(0);
  const first = useRef(true);

  const reload = useCallback(() => {
    setLoading(true);
    try {
      frameRef.current?.contentWindow?.location.reload();
    } catch {
      setNonce((n) => n + 1);
    }
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    reload();
  }, [reloadKey, reload]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => entry && setBox({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [published]);

  const scale = device === "computer" && box.w ? Math.min(1, box.w / COMPUTER_WIDTH) : 1;

  return (
    <div className={cn("flex min-h-0 flex-col overflow-hidden rounded-theme-lg border border-border-strong/40 bg-surface shadow-sm", className)}>
      <div className="flex items-center gap-2 border-b border-border bg-background px-3 py-2">
        <span className="hidden gap-1.5 sm:flex" aria-hidden>
          <i className="size-2.5 rounded-full bg-border-strong/50" />
          <i className="size-2.5 rounded-full bg-border-strong/50" />
          <i className="size-2.5 rounded-full bg-border-strong/50" />
        </span>
        <p className="min-w-0 flex-1 truncate rounded-full bg-surface px-3 py-1 text-xs text-muted">Your website · {href}</p>
        <div role="radiogroup" aria-label="Preview size" className="flex rounded-full bg-border/50 p-0.5">
          {(
            [
              ["phone", "Phone", Smartphone],
              ["computer", "Computer", Monitor],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={device === value}
              aria-label={label}
              title={label}
              onClick={() => setDevice(value)}
              className={cn("rounded-full p-1.5 transition", device === value ? "bg-surface text-primary shadow-sm" : "text-muted hover:text-text")}
            >
              <Icon className="size-3.5" />
            </button>
          ))}
        </div>
        <button type="button" onClick={reload} disabled={!published} aria-label="Refresh the preview" title="Refresh" className="rounded-full p-1.5 text-muted transition hover:bg-border/60 hover:text-text disabled:opacity-40">
          <RefreshCw className={cn("size-4", loading && published && "animate-spin")} />
        </button>
        <a href={href} target="_blank" rel="noopener" aria-label="Open the page in a new tab" title="Open in a new tab" className="rounded-full p-1.5 text-muted transition hover:bg-border/60 hover:text-text">
          <ExternalLink className="size-4" />
        </a>
      </div>

      {published ? (
        <div ref={boxRef} className="relative min-h-0 flex-1 overflow-hidden bg-[#efeae0]">
          <iframe
            key={nonce}
            ref={frameRef}
            src={href}
            title="Preview of your page"
            onLoad={() => setLoading(false)}
            className="absolute left-0 top-0 border-0 bg-white"
            style={
              device === "computer"
                ? { width: COMPUTER_WIDTH, height: box.h / scale || "100%", transform: `scale(${scale})`, transformOrigin: "top left" }
                : { width: "100%", height: "100%" }
            }
          />
          {loading && <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 animate-pulse bg-primary" aria-hidden />}
        </div>
      ) : (
        <div className="grid flex-1 place-items-center px-6 py-16 text-center">
          <div className="max-w-xs">
            <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-border/60 text-muted">
              <EyeOff className="size-5" />
            </span>
            <p className="font-heading text-lg">This page is hidden</p>
            <p className="mt-1 text-sm text-muted">Visitors can&apos;t see it, so there is nothing to preview. Switch it on in Page settings and save to see it here.</p>
          </div>
        </div>
      )}
    </div>
  );
}
