"use client";

import { ChoiceField } from "@/components/admin/pages/data-controls";

export function PressStripFields() {
  return (
    <ChoiceField
      name="mode"
      label="How press is shown"
      help="A sliding strip shows just the names or logos. The full list adds quotes and links."
      options={[{ value: "logos", label: "Sliding strip" }, { value: "all-detailed", label: "Full list with quotes" }]}
    />
  );
}
