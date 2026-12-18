"use client";

import { useState } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { z } from "zod";
import type { ActionResult } from "@/lib/action-result";

/** Show an action's result as a toast (green or red). Returns the result so callers can continue. */
export function notify<T>(res: ActionResult<T>, successMessage?: string): ActionResult<T> {
  if (res.ok) {
    if (successMessage || res.message) toast.success(successMessage ?? res.message);
  } else {
    toast.error(res.message);
  }
  return res;
}

type Options<S extends z.ZodType, D> = {
  schema: S;
  defaultValues: DefaultValues<z.input<S> & FieldValues>;
  /** The server action. Receives the validated values. */
  action: (values: z.output<S>) => Promise<ActionResult<D>>;
  onSuccess?: (res: ActionResult<D>, values: z.output<S>) => void;
  successMessage?: string;
};

/**
 * One form pattern for the whole dashboard:
 * zod validation in the browser → server action (which validates again) → toast → field errors from the server.
 */
export function useActionForm<S extends z.ZodType, D = undefined>({ schema, defaultValues, action, onSuccess, successMessage }: Options<S, D>) {
  type In = z.input<S> & FieldValues;
  const [saving, setSaving] = useState(false);
  const form = useForm<In, unknown, z.output<S>>({
    // The resolver's generics are looser than the form's; the schema is the single source of truth.
    resolver: zodResolver(schema as never) as never,
    defaultValues,
    mode: "onTouched",
  });

  const submit = form.handleSubmit(async (values) => {
    setSaving(true);
    try {
      const res = await action(values);
      notify(res, successMessage);
      if (res.ok) {
        form.reset(form.getValues());
        onSuccess?.(res, values);
      } else if (res.fieldErrors) {
        for (const [path, message] of Object.entries(res.fieldErrors)) {
          form.setError(path as Path<In>, { message });
        }
      }
    } catch {
      toast.error("Something went wrong and your change was not saved. Please try again.");
    } finally {
      setSaving(false);
    }
  });

  return { form: form as unknown as UseFormReturn<In, unknown, z.output<S>>, submit, saving, dirty: form.formState.isDirty };
}
