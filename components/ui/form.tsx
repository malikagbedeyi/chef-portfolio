"use client";

import { useId, type ReactNode } from "react";
import { Controller, useFormContext, type ControllerRenderProps, type FieldValues, get } from "react-hook-form";
import { Field } from "@/components/ui/Field";
import { Input, Textarea } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Select, type SelectOption } from "@/components/ui/Select";
import { LinkField } from "@/components/ui/LinkField";
import { cn } from "@/lib/cn";

type RenderApi = { field: ControllerRenderProps<FieldValues, string>; id: string; invalid: boolean };

type BaseProps = { name: string; label?: string; help?: string; required?: boolean; hint?: ReactNode; className?: string };

/** Label + control + error, wired to react-hook-form. `children` receives the controller. */
export function FormField({ name, label, help, required, hint, className, children }: BaseProps & { children: (api: RenderApi) => ReactNode }) {
  const { control, formState } = useFormContext();
  const id = useId();
  const error = (get(formState.errors, name) as { message?: string } | undefined)?.message;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field label={label} help={help} error={error} htmlFor={id} required={required} hint={hint} className={className}>
          {children({ field, id, invalid: !!error })}
        </Field>
      )}
    />
  );
}

export function TextField({ placeholder, type = "text", maxLength, counter, ...base }: BaseProps & { placeholder?: string; type?: string; maxLength?: number; counter?: boolean }) {
  return (
    <FormField {...base} hint={counter ? undefined : base.hint}>
      {({ field, id, invalid }) => (
        <Input
          id={id}
          type={type}
          placeholder={placeholder}
          maxLength={maxLength}
          aria-invalid={invalid || undefined}
          {...field}
          value={field.value ?? ""}
          onChange={(e) => field.onChange(e.target.value)}
        />
      )}
    </FormField>
  );
}

export function TextareaField({ placeholder, rows = 4, maxLength, ...base }: BaseProps & { placeholder?: string; rows?: number; maxLength?: number }) {
  return (
    <FormField {...base}>
      {({ field, id, invalid }) => (
        <Textarea id={id} rows={rows} placeholder={placeholder} maxLength={maxLength} aria-invalid={invalid || undefined} {...field} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value)} />
      )}
    </FormField>
  );
}

/** Row with the label and help on the left and the switch on the right. */
export function SwitchField({ name, label, help, className }: { name: string; label: string; help?: string; className?: string }) {
  const { control } = useFormContext();
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div className={cn("flex items-start justify-between gap-4 rounded-theme border border-border bg-surface px-4 py-3", className)}>
          <label htmlFor={id} className="cursor-pointer">
            <span className="block text-[0.92rem] font-semibold">{label}</span>
            {help && <span className="mt-0.5 block text-[0.8rem] leading-snug text-muted">{help}</span>}
          </label>
          <Switch id={id} checked={!!field.value} onChange={field.onChange} label={label} />
        </div>
      )}
    />
  );
}

export function SelectField({ options, placeholder, ...base }: BaseProps & { options: SelectOption[]; placeholder?: string }) {
  return (
    <FormField {...base}>
      {({ field, id, invalid }) => <Select id={id} value={field.value ?? ""} onChange={field.onChange} options={options} placeholder={placeholder} invalid={invalid} />}
    </FormField>
  );
}

export function LinkFormField({ allowEmpty = true, ...base }: BaseProps & { allowEmpty?: boolean }) {
  return <FormField {...base}>{({ field, id }) => <LinkField id={id} value={field.value ?? ""} onChange={field.onChange} allowEmpty={allowEmpty} />}</FormField>;
}
