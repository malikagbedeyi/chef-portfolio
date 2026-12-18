"use client";

import { useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { Portal } from "@/components/ui/Portal";
import { useFocusTrap, useOverlay } from "@/components/ui/overlay";
import { cn } from "@/lib/cn";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  /** Used for the delete confirmation so it sits above a side panel */
  className?: string;
};

/** Centred dialog over a dark overlay. */
export function Dialog({ open, onClose, title, description, children, footer, size = "md", className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useOverlay(open, onClose);
  useFocusTrap(open, ref);
  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-6">
            <motion.div
              className="absolute inset-0 bg-[#14110c]/55 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onClose}
              aria-hidden
            />
            <motion.div
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              tabIndex={-1}
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[1.25rem] bg-surface text-text shadow-2xl outline-none sm:rounded-[1.1rem]",
                size === "sm" && "sm:max-w-md",
                size === "md" && "sm:max-w-lg",
                size === "lg" && "sm:max-w-2xl",
                className,
              )}
            >
              <header className="flex items-start justify-between gap-4 border-b border-border px-6 pb-4 pt-5">
                <div>
                  <h2 className="font-heading text-[1.35rem] leading-tight">{title}</h2>
                  {description && <p className="mt-1 text-sm text-muted">{description}</p>}
                </div>
                <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 rounded-full p-2 text-muted transition hover:bg-border/60 hover:text-text">
                  <X className="size-5" />
                </button>
              </header>
              <div className="admin-scroll flex-1 overflow-y-auto px-6 py-5">{children}</div>
              {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-background/60 px-6 py-4">{footer}</footer>}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Portal>
  );
}
