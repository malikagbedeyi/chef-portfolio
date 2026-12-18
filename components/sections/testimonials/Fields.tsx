"use client";

import { ChoiceField } from "@/components/admin/pages/data-controls";

export function TestimonialsFields() {
  return (
    <ChoiceField
      name="style"
      label="How the reviews appear"
      help="A slideshow shows one review at a time. A grid shows several at once."
      options={[{ value: "carousel", label: "Slideshow" }, { value: "grid", label: "Grid" }]}
    />
  );
}
