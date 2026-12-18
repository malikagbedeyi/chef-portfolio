"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2 } from "lucide-react";
import { DatePicker, todayString } from "@/components/ui/DatePicker";
import { Field } from "@/components/ui/Field";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { inquiryFormSchema, type InquiryFormInput } from "@/lib/validators/inquiry-form";
import { BUDGET_OPTIONS, OTHER_EVENT_TYPE } from "@/lib/inquiry-options";
import { submitInquiry } from "@/server/actions/inquiry-public";

type Props = { services: { slug: string; title: string }[]; successMessage: string };

const empty: InquiryFormInput = { name: "", email: "", phone: "", eventType: "", eventDate: "", guests: "", location: "", budget: "", message: "", website: "" };

function Form({ services, successMessage }: Props) {
  const params = useSearchParams();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { control, register, handleSubmit, setError: setFieldError, setValue, reset, formState } = useForm<InquiryFormInput>({
    resolver: zodResolver(inquiryFormSchema) as never,
    defaultValues: empty,
    mode: "onTouched",
  });
  const { errors, isSubmitting } = formState;

  const eventOptions = useMemo(
    () => [...services.map((s) => ({ value: s.title, label: s.title })), { value: OTHER_EVENT_TYPE, label: OTHER_EVENT_TYPE }],
    [services],
  );

  // Arriving from "Plan a dinner" (?service=private-dining) pre-selects that experience.
  useEffect(() => {
    const slug = params.get("service");
    const found = slug ? services.find((s) => s.slug === slug) : null;
    if (found) setValue("eventType", found.title);
  }, [params, services, setValue]);

  async function onSubmit(values: InquiryFormInput) {
    setError(null);
    try {
      const res = await submitInquiry(values);
      if (res.ok) {
        setDone(true);
        reset(empty);
      } else {
        if (res.fieldErrors) for (const [k, m] of Object.entries(res.fieldErrors)) setFieldError(k as keyof InquiryFormInput, { message: m });
        setError(res.message);
      }
    } catch {
      setError("We couldn't send your message just now. Please check your connection and try again.");
    }
  }

  if (done) {
    return (
      <div role="status" className="flex min-h-[26rem] flex-col items-center justify-center rounded-theme-lg border border-border bg-surface p-10 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-primary text-on-primary">
          <Check className="size-8" aria-hidden />
        </span>
        <p className="mt-6 max-w-sm font-heading text-[1.6rem] leading-snug">{successMessage}</p>
        <button type="button" onClick={() => setDone(false)} className="btn btn-secondary mt-8">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-theme-lg border border-border bg-surface p-6 shadow-[0_24px_60px_-34px_rgba(40,28,10,0.35)] sm:p-9">
      {/* Honeypot: hidden from people, irresistible to bots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this empty
          <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" htmlFor="c-name" error={errors.name?.message} required>
          <Input id="c-name" autoComplete="name" aria-invalid={!!errors.name || undefined} {...register("name")} />
        </Field>
        <Field label="Email" htmlFor="c-email" error={errors.email?.message} required>
          <Input id="c-email" type="email" autoComplete="email" aria-invalid={!!errors.email || undefined} {...register("email")} />
        </Field>
        <Field label="Phone (optional)" htmlFor="c-phone" error={errors.phone?.message}>
          <Input id="c-phone" type="tel" autoComplete="tel" {...register("phone")} />
        </Field>
        <Field label="What are you planning?" htmlFor="c-type" error={errors.eventType?.message}>
          <Controller control={control} name="eventType" render={({ field }) => <Select id="c-type" value={field.value} onChange={field.onChange} options={eventOptions} placeholder="Choose an experience" />} />
        </Field>
        <Field label="Date of the event" htmlFor="c-date" error={errors.eventDate?.message}>
          <Controller control={control} name="eventDate" render={({ field }) => <DatePicker id="c-date" value={field.value ?? ""} onChange={field.onChange} min={todayString()} placeholder="Pick a date" invalid={!!errors.eventDate} />} />
        </Field>
        <Field label="Number of guests" htmlFor="c-guests" error={errors.guests?.message}>
          <Input id="c-guests" inputMode="numeric" placeholder="e.g. 12" aria-invalid={!!errors.guests || undefined} {...register("guests")} />
        </Field>
        <Field label="Where will it be?" htmlFor="c-loc" error={errors.location?.message}>
          <Input id="c-loc" placeholder="City, venue or address" {...register("location")} />
        </Field>
        <Field label="Budget" htmlFor="c-budget" error={errors.budget?.message}>
          <Controller control={control} name="budget" render={({ field }) => <Select id="c-budget" value={field.value} onChange={field.onChange} options={BUDGET_OPTIONS.map((b) => ({ value: b, label: b }))} placeholder="Choose a range" />} />
        </Field>
      </div>
      <Field label="Tell me about your occasion" htmlFor="c-msg" error={errors.message?.message} required className="mt-5">
        <Textarea id="c-msg" rows={5} placeholder="Who is coming, what you're celebrating, any dishes you love or foods to avoid…" aria-invalid={!!errors.message || undefined} {...register("message")} />
      </Field>
      {error && (
        <p role="alert" className="mt-5 rounded-theme-sm bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{error}</p>
      )}
      <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-lg mt-7 w-full sm:w-auto">
        {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {isSubmitting ? "Sending…" : "Send my enquiry"}
      </button>
    </form>
  );
}

export function ContactForm(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-[34rem] rounded-theme-lg border border-border bg-surface" aria-busy />}>
      <Form {...props} />
    </Suspense>
  );
}
