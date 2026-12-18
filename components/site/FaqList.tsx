"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useMotionAllowed } from "@/components/site/motion";
import { cn } from "@/lib/cn";

export function FaqList({ faqs }: { faqs: { id: string; question: string; answer: string }[] }) {
  const [open, setOpen] = useState<string | null>(faqs[0]?.id ?? null);
  const allowed = useMotionAllowed();
  return (
    <div className="divide-y divide-border border-y border-border">
      {faqs.map((f) => {
        const isOpen = open === f.id;
        return (
          <div key={f.id}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-${f.id}`}
                id={`faq-btn-${f.id}`}
                onClick={() => setOpen(isOpen ? null : f.id)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left font-heading text-[1.3rem] leading-snug sm:text-[1.5rem]"
              >
                {f.question}
                <Plus className={cn("size-6 shrink-0 text-accent transition-transform duration-300", isOpen && "rotate-45")} aria-hidden />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-${f.id}`}
                  role="region"
                  aria-labelledby={`faq-btn-${f.id}`}
                  initial={{ height: allowed ? 0 : "auto", opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: allowed ? 0 : "auto", opacity: 0 }}
                  transition={{ duration: allowed ? 0.4 : 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-3xl whitespace-pre-line pb-7 text-[1.02rem] leading-[1.75] text-text-soft">{f.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
