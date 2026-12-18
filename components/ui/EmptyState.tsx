import type { ReactNode } from "react";

/** Shown when a list has nothing in it yet: one friendly line and one clear action. */
export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-theme-lg border border-dashed border-border-strong/50 bg-surface px-6 py-14 text-center">
      {icon && <div className="mb-4 grid size-14 place-items-center rounded-full bg-primary-soft text-primary">{icon}</div>}
      <h3 className="font-heading text-xl">{title}</h3>
      {text && <p className="mt-1.5 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
