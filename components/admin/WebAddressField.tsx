"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/Input";
import { slugify } from "@/lib/slugify";

/**
 * "Web address" box. It writes itself from the name field until the owner types in it by hand
 * (clearing it hands control back to the name).
 */
export function WebAddressField({ source, help }: { source: string; help: string }) {
  const { control, setValue, getValues } = useFormContext();
  const name = (useWatch({ control, name: source }) as string | undefined) ?? "";
  // Follow the name only while the address still matches it.
  const manual = useRef<boolean | null>(null);
  if (manual.current === null) {
    const slug = (getValues("slug") as string | undefined) ?? "";
    manual.current = slug !== "" && slug !== slugify(name);
  }

  useEffect(() => {
    if (manual.current) return;
    const next = name.trim() ? slugify(name) : "";
    if (next !== (getValues("slug") ?? "")) setValue("slug", next, { shouldDirty: true });
  }, [name, getValues, setValue]);

  return (
    <FormField name="slug" label="Web address" help={help}>
      {({ field, id, invalid }) => (
        <Input
          id={id}
          aria-invalid={invalid || undefined}
          maxLength={80}
          value={field.value ?? ""}
          onChange={(e) => {
            manual.current = e.target.value !== "";
            field.onChange(e.target.value);
          }}
          onBlur={() => {
            if (field.value) field.onChange(slugify(field.value));
            field.onBlur();
          }}
        />
      )}
    </FormField>
  );
}
