import { Eye } from "lucide-react";
import type { NavRow } from "@/components/admin/navigation/NavigationManager";

/** A small mock of the website menu, built from the same links the visitor will see. */
export function NavPreview({ items, hiddenHrefs }: { items: NavRow[]; hiddenHrefs: string[] }) {
  const shown = items.filter((i) => i.isVisible && !hiddenHrefs.includes(i.href));
  return (
    <section aria-label="How your menu looks" className="mb-6 rounded-theme-lg border border-border bg-surface p-4 sm:p-5">
      <p className="mb-3 flex items-center gap-2 text-[0.8rem] font-semibold uppercase tracking-wider text-muted">
        <Eye className="size-4" aria-hidden /> How your menu looks
      </p>
      <div className="no-scrollbar overflow-x-auto rounded-theme border border-border bg-background px-4 py-3">
        {shown.length === 0 ? (
          <p className="text-sm text-muted">No links are showing yet. Add one below or switch a link on.</p>
        ) : (
          <ul className="flex min-w-max items-center gap-6">
            {shown.map((i) => (
              <li key={i.id}>
                {i.isButton ? (
                  <span className="btn btn-primary btn-sm pointer-events-none">{i.label}</span>
                ) : (
                  <span className="text-[0.92rem] font-semibold text-text">{i.label}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-3 text-[0.82rem] leading-snug text-muted">
        If a link goes to a page that is switched off in <strong className="font-semibold text-text">Pages</strong>, it is hidden from the menu automatically. It comes back when you switch the page on again.
      </p>
    </section>
  );
}
