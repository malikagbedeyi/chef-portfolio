import { Globe } from "lucide-react";

/** One calm line under a screen's title: where this content shows up on the website. */
export function AppearsOn({ children }: { children: React.ReactNode }) {
  return (
    <p className="-mt-3 mb-6 flex items-start gap-2 text-[0.84rem] text-muted">
      <Globe className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
