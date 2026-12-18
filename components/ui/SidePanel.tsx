"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { Portal } from "@/components/ui/Portal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useFocusTrap, useOverlay } from "@/components/ui/overlay";
import { cn } from "@/lib/cn";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Sticky bar at the bottom: Save / Cancel buttons */
  footer?: ReactNode | ((requestClose: () => void) => ReactNode);
  /** When true, closing asks "Leave without saving?" first */
  dirty?: boolean;
  width?: "md" | "lg" | "xl";
  headerActions?: ReactNode;
};

/** Full-height panel that slides in from the right over a dark overlay. Used for editing anything. */
export function SidePanel({ open, onClose, title, subtitle, children, footer, dirty, width = "md", headerActions }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [askLeave, setAskLeave] = useState(false);

  const requestClose = useCallback(() => {
    if (dirty) setAskLeave(true);
    else onClose();
  }, [dirty, onClose]);

  useOverlay(open && !askLeave, requestClose);
  useFocusTrap(open && !askLeave, ref);

  useEffect(() => {
    if (!open || !dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [open, dirty]);

  return (
    <>
      <Portal>
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-50">
              <motion.div
                className="absolute inset-0 bg-[#14110c]/55 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={requestClose}
                aria-hidden
              />
              <motion.aside
                ref={ref}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                tabIndex={-1}
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "tween", duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  "absolute right-0 top-0 flex h-dvh w-full flex-col bg-background text-text shadow-2xl outline-none",
                  width === "md" && "sm:max-w-[560px]",
                  width === "lg" && "sm:max-w-[720px]",
                  width === "xl" && "sm:max-w-[920px]",
                )}
              >
                <header className="flex items-start justify-between gap-3 border-b border-border bg-surface px-5 py-4 sm:px-7">
                  <div className="min-w-0">
                    <h2 className="truncate font-heading text-[1.4rem] leading-tight">{title}</h2>
                    {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
                  </div>
                  <div className="flex items-center gap-1">
                    {headerActions}
                    <button type="button" onClick={requestClose} aria-label="Close panel" className="rounded-full p-2 text-muted transition hover:bg-border/60 hover:text-text">
                      <X className="size-5" />
                    </button>
                  </div>
                </header>
                <div className="admin-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-7">{children}</div>
                {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-surface px-5 py-3.5 sm:px-7">{typeof footer === "function" ? footer(requestClose) : footer}</footer>}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>
      </Portal>
      <ConfirmDialog
        open={askLeave}
        onClose={() => setAskLeave(false)}
        onConfirm={() => {
          setAskLeave(false);
          onClose();
        }}
        title="Leave without saving?"
        message="You have changes that haven't been saved yet. If you leave now, they will be lost."
        confirmLabel="Leave without saving"
        cancelLabel="Keep editing"
        danger
      />
    </>
  );
}
