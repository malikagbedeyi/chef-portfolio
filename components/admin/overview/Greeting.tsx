"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => undefined;
}

function snapshot(): string {
  const now = new Date();
  const h = now.getHours();
  const part = h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const date = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return `${part}|${date}`;
}

/** "Good morning, Elias" and today's date, worked out on the visitor's own clock so it matches their time of day. */
export function Greeting({ firstName }: { firstName: string }) {
  const value = useSyncExternalStore(subscribe, snapshot, () => "Welcome back|");
  const [part, date] = value.split("|");
  return (
    <div className="mb-8">
      <p className="min-h-5 text-[0.92rem] text-muted">{date}</p>
      <h1 className="font-heading text-[2rem] leading-tight sm:text-[2.4rem]">
        {part}, {firstName}
      </h1>
    </div>
  );
}
