"use client";

import { cn } from "@/lib/cn";

type Props = {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
  id?: string;
  size?: "sm" | "md";
};

export function Switch({ checked, onChange, label, disabled, id, size = "md" }: Props) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-colors duration-200 disabled:opacity-50",
        size === "md" ? "h-6 w-11" : "h-5 w-9",
        checked ? "bg-primary" : "bg-border-strong/50",
      )}
    >
      <span
        className={cn(
          "inline-block rounded-full bg-white shadow transition-transform duration-200",
          size === "md" ? "size-5" : "size-4",
          checked ? (size === "md" ? "translate-x-[22px]" : "translate-x-[18px]") : "translate-x-0.5",
        )}
      />
    </button>
  );
}
