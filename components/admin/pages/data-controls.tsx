"use client";

import { FormField, SwitchField } from "@/components/ui/form";
import { Input } from "@/components/ui/Input";
import { Segmented } from "@/components/ui/Segmented";
import { Slider } from "@/components/ui/Slider";

/** Small building blocks shared by the `Fields.tsx` of each section type. All of them write to `data.<name>`. */

export function ChoiceField<T extends string>({ name, label, help, options }: { name: string; label: string; help?: string; options: { value: T; label: string }[] }) {
  return (
    <FormField name={`data.${name}`} label={label} help={help}>
      {({ field }) => <Segmented<T> value={field.value as T} onChange={field.onChange} options={options} label={label} />}
    </FormField>
  );
}

export function ToggleField({ name, label, help }: { name: string; label: string; help?: string }) {
  return <SwitchField name={`data.${name}`} label={label} help={help} />;
}

export function PercentField({ name, label, help, max }: { name: string; label: string; help?: string; max: number }) {
  return (
    <FormField name={`data.${name}`} label={label} help={help}>
      {({ field }) => <Slider label={label} value={Number(field.value ?? 0)} onChange={field.onChange} min={0} max={max} step={0.05} format={(v) => `${Math.round(v * 100)}%`} />}
    </FormField>
  );
}

/** A whole-number box that can't leave its allowed range. */
export function NumberField({ name, label, help, min, max }: { name: string; label: string; help?: string; min: number; max: number }) {
  return (
    <FormField name={`data.${name}`} label={label} help={help}>
      {({ field, id, invalid }) => (
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          aria-invalid={invalid || undefined}
          className="max-w-[8rem]"
          name={field.name}
          ref={field.ref}
          onBlur={field.onBlur}
          value={field.value ?? ""}
          onChange={(e) => {
            const n = Math.round(Number(e.target.value));
            field.onChange(e.target.value === "" || Number.isNaN(n) ? "" : Math.min(max, Math.max(min, n)));
          }}
        />
      )}
    </FormField>
  );
}
