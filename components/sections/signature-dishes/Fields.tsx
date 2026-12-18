"use client";

import { ChoiceField, NumberField, ToggleField } from "@/components/admin/pages/data-controls";

export function SignatureDishesFields() {
  return (
    <>
      <ChoiceField
        name="mode"
        label="Which dishes to show"
        help="“Favourites only” shows the dishes you marked as favourites. The other option shows your whole menu, grouped by section."
        options={[{ value: "featured", label: "Favourites only" }, { value: "all-by-category", label: "Whole menu by section" }]}
      />
      <NumberField name="limit" label="How many dishes at most" help="A number between 1 and 24." min={1} max={24} />
      <ToggleField name="showFilters" label="Let visitors filter by menu section" help="Adds small buttons above the dishes, such as Starters or Desserts." />
    </>
  );
}
