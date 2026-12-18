import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

/** The announcement bar as it appears at the very top of the website (uses the site's main colour). */
export function AnnouncementPreview({ enabled, text, hasLink }: { enabled: boolean; text: string; hasLink: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <div className={cn("overflow-hidden rounded-theme border border-border transition-opacity", !enabled && "opacity-45")}>
        <div className="flex items-center justify-center gap-2 bg-primary px-4 py-2.5 text-center text-[0.84rem] font-semibold text-on-primary">
          <span>{text.trim() || "Your message will appear here"}</span>
          {hasLink && <ArrowRight className="size-4 shrink-0" aria-hidden />}
        </div>
        <div className="bg-background px-4 py-3 text-xs text-muted">Your website menu and page start below the bar.</div>
      </div>
      {!enabled && <p className="text-[0.8rem] text-amber-700">The bar is switched off, so visitors don&apos;t see it at the moment.</p>}
    </div>
  );
}
