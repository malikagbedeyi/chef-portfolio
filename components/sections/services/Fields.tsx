"use client";

import { ChoiceField } from "@/components/admin/pages/data-controls";

export function ServicesFields() {
  return (
    <ChoiceField
      name="mode"
      label="Which experiences to show"
      help="“Favourites only” shows a short teaser. “Everything in detail” shows every experience with what is included."
      options={[{ value: "featured", label: "Favourites only" }, { value: "all-detailed", label: "Everything in detail" }]}
    />
  );
}
