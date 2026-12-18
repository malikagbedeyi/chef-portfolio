"use client";

import { ToggleField } from "@/components/admin/pages/data-controls";
import { TextareaField } from "@/components/ui/form";

export function ContactDetailsFields() {
  return (
    <>
      <TextareaField
        name="data.successMessage"
        label="Thank-you message"
        help="What visitors read after they send the booking form."
        rows={3}
        maxLength={400}
      />
      <ToggleField name="showWhatsApp" label="Show the WhatsApp button" help="Only appears if you have added a WhatsApp number in Site Settings." />
      <ToggleField name="showMap" label="Show a map link" help="Adds a link to your location on a map, if you have added one in Site Settings." />
    </>
  );
}
