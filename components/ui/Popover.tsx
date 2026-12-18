"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Portal } from "@/components/ui/Portal";
import { cn } from "@/lib/cn";

type Props = {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  children: ReactNode;
  className?: string;
  /** Match the anchor's width (dropdowns) or size to content (menus). */
  matchWidth?: boolean;
  align?: "start" | "end";
  minWidth?: number;
  role?: string;
  id?: string;
};

type Pos = { left: number; top?: number; bottom?: number; width?: number; maxHeight: number };

/** A floating panel attached to an anchor element. Flips upward when there is no room below. */
export function Popover({ open, onClose, anchorRef, children, className, matchWidth = true, align = "start", minWidth = 0, role, id }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Pos | null>(null);

  const place = useCallback(() => {
    const a = anchorRef.current;
    if (!a) return;
    const r = a.getBoundingClientRect();
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const below = vh - r.bottom - 12;
    const above = r.top - 12;
    const flip = below < 240 && above > below;
    const width = matchWidth ? r.width : undefined;
    const effW = Math.max(width ?? 0, minWidth);
    let left = align === "end" ? r.right - Math.max(effW, ref.current?.offsetWidth ?? effW) : r.left;
    left = Math.max(8, Math.min(left, vw - Math.max(effW, ref.current?.offsetWidth ?? effW) - 8));
    setPos({
      left,
      width,
      maxHeight: Math.min(380, flip ? above : below),
      ...(flip ? { bottom: vh - r.top + 6 } : { top: r.bottom + 6 }),
    });
  }, [anchorRef, matchWidth, align, minWidth]);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    const raf = requestAnimationFrame(place);
    return () => cancelAnimationFrame(raf);
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || anchorRef.current?.contains(t)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        anchorRef.current?.focus();
      }
    };
    const onMove = () => place();
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open, onClose, anchorRef, place]);

  if (!open) return null;
  return (
    <Portal>
      <div
        ref={ref}
        id={id}
        role={role}
        style={{
          position: "fixed",
          left: pos?.left ?? -9999,
          top: pos?.top,
          bottom: pos?.bottom,
          width: pos?.width,
          minWidth: minWidth || undefined,
          maxHeight: pos?.maxHeight ?? 320,
          visibility: pos ? "visible" : "hidden",
        }}
        className={cn(
          "admin-scroll z-[80] overflow-auto rounded-theme border border-border bg-surface text-text shadow-[0_18px_50px_-12px_rgba(20,16,8,0.28)]",
          className,
        )}
      >
        {children}
      </div>
    </Portal>
  );
}
