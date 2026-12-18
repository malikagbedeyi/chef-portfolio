"use client";

import { ToggleField } from "@/components/admin/pages/data-controls";

export function StatsFields() {
  return <ToggleField name="animateNumbers" label="Count the numbers up" help="The numbers count up from zero when a visitor scrolls to them." />;
}
