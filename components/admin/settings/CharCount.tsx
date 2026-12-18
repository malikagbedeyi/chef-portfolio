"use client";

import { useWatch } from "react-hook-form";
import { cn } from "@/lib/cn";

/** "42 / 60": green while the text fits, amber when it is longer than the ideal length. */
export function CharCount({ name, ideal }: { name: string; ideal: number }) {
  const value = useWatch({ name }) as string | undefined;
  const n = (value ?? "").trim().length;
  return (
    <span className={cn("font-semibold tabular-nums", n <= ideal ? "text-emerald-700" : "text-amber-700")}>
      {n} / {ideal}
      <span className="sr-only">{n <= ideal ? " characters, a good length" : " characters, a little long"}</span>
    </span>
  );
}
