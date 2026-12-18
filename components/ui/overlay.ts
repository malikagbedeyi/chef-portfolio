"use client";

import { useEffect, useRef } from "react";

/** Stack of open overlays, so Esc only closes the top-most one. */
const stack: symbol[] = [];

export function useOverlay(open: boolean, onEscape: () => void) {
  const idRef = useRef<symbol>(Symbol("overlay"));
  const cb = useRef(onEscape);
  useEffect(() => {
    cb.current = onEscape;
  });

  useEffect(() => {
    if (!open) return;
    const id = idRef.current;
    stack.push(id);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stack[stack.length - 1] === id) {
        // a popover (dropdown) handles its own Esc in the capture phase first
        if (e.defaultPrevented) return;
        cb.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      const i = stack.indexOf(id);
      if (i >= 0) stack.splice(i, 1);
      if (stack.length === 0) document.body.style.overflow = prevOverflow;
    };
  }, [open]);
}

/** Keeps keyboard focus inside a container while it is open, and restores focus on close. */
export function useFocusTrap(open: boolean, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const focusables = () =>
      Array.from(
        el?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])') ?? [],
      ).filter((n) => n.offsetParent !== null);
    const t = setTimeout(() => {
      if (!el?.contains(document.activeElement)) (focusables()[0] ?? el)?.focus();
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !el) return;
      const f = focusables();
      if (f.length === 0) return;
      const first = f[0]!;
      const last = f[f.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    el?.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      el?.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, ref]);
}
