"use client";

import { ChoiceField, NumberField, ToggleField } from "@/components/admin/pages/data-controls";

export function GalleryPreviewFields() {
  return (
    <>
      <ChoiceField
        name="mode"
        label="Which photos to show"
        help="“Favourites only” shows the photos you marked as favourites in Gallery."
        options={[{ value: "featured", label: "Favourites only" }, { value: "all", label: "Everything" }]}
      />
      <NumberField name="limit" label="How many photos at most" help="A number between 1 and 48." min={1} max={48} />
      <ToggleField name="showFilters" label="Let visitors filter by category" help="Adds small buttons above the photos, such as Plated dishes or Events." />
    </>
  );
}
