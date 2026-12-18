"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { useMotionAllowed } from "@/components/site/motion";

function split(value: string): { prefix: string; num: number | null; suffix: string; decimals: number; grouped: boolean } {
  const m = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(value.trim());
  if (!m) return { prefix: "", num: null, suffix: value, decimals: 0, grouped: false };
  const raw = m[2]!;
  return { prefix: m[1]!, num: Number(raw.replace(/,/g, "")), suffix: m[3]!, decimals: raw.includes(".") ? raw.split(".")[1]!.length : 0, grouped: raw.includes(",") };
}

function Counter({ value, animate }: { value: string; animate: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const parts = split(value);
  const [shown, setShown] = useState<number | null>(null); // null = show the real value

  useEffect(() => {
    if (!animate || parts.num === null || !inView) return;
    const target = parts.num;
    const start = performance.now();
    const dur = 1700;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setShown(null);
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShown(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, animate, value]);

  const text =
    shown === null || parts.num === null
      ? value
      : `${parts.prefix}${shown.toLocaleString("en-US", { minimumFractionDigits: parts.decimals, maximumFractionDigits: parts.decimals, useGrouping: parts.grouped })}${parts.suffix}`;
  return <span ref={ref} aria-label={value}>{text}</span>;
}

export function StatsGrid({ stats, animate, light }: { stats: { id: string; value: string; label: string }[]; animate: boolean; light: boolean }) {
  const allowed = useMotionAllowed();
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.id} className="border-t border-current/20 pt-6 text-center md:text-left">
          <dt className="sr-only">{s.label}</dt>
          <dd className="font-heading text-[3.4rem] leading-none tracking-tight sm:text-[4.4rem] lg:text-[5.2rem]" aria-hidden>
            <Counter value={s.value} animate={animate && allowed} />
          </dd>
          <dd className={`mt-4 text-[0.82rem] font-semibold uppercase tracking-[0.14em] ${light ? "text-on-primary/70" : "text-muted"}`}>{s.label}</dd>
        </div>
      ))}
    </dl>
  );
}
