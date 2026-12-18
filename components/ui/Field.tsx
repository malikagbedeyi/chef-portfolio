import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  label?: string;
  help?: string;
  error?: string;
  htmlFor?: string;
  required?: boolean;
  /** e.g. character counter on the right of the label row */
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Label + helper line + error line around any control. */
export function Field({ label, help, error, htmlFor, required, hint, children, className }: Props) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {(label || hint) && (
        <div className="flex items-baseline justify-between gap-3">
          {label && (
            <label htmlFor={htmlFor} className="text-[0.86rem] font-semibold text-text">
              {label}
              {required && <span className="ml-0.5 text-red-600" aria-hidden> *</span>}
            </label>
          )}
          {hint && <span className="text-xs text-muted">{hint}</span>}
        </div>
      )}
      {children}
      {error ? (
        <p role="alert" className="text-[0.8rem] font-medium text-red-700">{error}</p>
      ) : help ? (
        <p className="text-[0.8rem] leading-snug text-muted">{help}</p>
      ) : null}
    </div>
  );
}
