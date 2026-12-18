"use client";

import { CircleHelp } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { TextField, TextareaField, SwitchField } from "@/components/ui/form";
import { CollectionManager, ItemForm, type CreateContext, type PanelContext } from "@/components/admin/CollectionManager";
import { faqSchema } from "@/lib/validators/faq";
import { useActionForm } from "@/lib/use-action-form";
import { saveFaq } from "@/server/actions/faqs";

export type FaqRow = { id: string; question: string; answer: string; isVisible: boolean };

function FaqFields() {
  return (
    <>
      <TextField name="question" label="Question" help="Write it the way a guest would ask it." required maxLength={300} />
      <TextareaField name="answer" label="Answer" help="A short, friendly answer. Line breaks are kept." rows={6} required />
      <SwitchField name="isVisible" label="Show on your website" help="Switch off to hide it without deleting it." />
    </>
  );
}

function EditForm({ item, ctx }: { item: FaqRow; ctx: PanelContext }) {
  const { form, submit, saving } = useActionForm({
    schema: faqSchema,
    defaultValues: { id: item.id, question: item.question, answer: item.answer, isVisible: item.isVisible },
    action: saveFaq,
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
      <FaqFields />
    </ItemForm>
  );
}

function CreateForm({ ctx }: { ctx: CreateContext }) {
  const { form, submit, saving } = useActionForm({
    schema: faqSchema,
    defaultValues: { question: "", answer: "", isVisible: true },
    action: saveFaq,
    successMessage: "Question added.",
    onSuccess: (res) => res.data?.id && ctx.created(res.data.id),
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId: ctx.formId, setDirty: () => undefined, setSaving: ctx.setSaving }}>
      <FaqFields />
    </ItemForm>
  );
}

export function FaqManager({ items }: { items: FaqRow[] }) {
  return (
    <CollectionManager<FaqRow>
      entity="faq"
      items={items}
      getId={(f) => f.id}
      getTitle={(f) => f.question}
      getSubtitle={(f) => f.answer}
      getVisible={(f) => f.isVisible}
      renderBadges={(f) => (f.isVisible ? null : <Badge>Hidden</Badge>)}
      singular="question"
      empty={{ title: "No questions yet", text: "Add the questions guests ask most. They appear in an easy open-and-close list.", icon: <CircleHelp className="size-6" /> }}
      renderEdit={(item, ctx) => <EditForm key={item.id} item={item} ctx={ctx} />}
      renderCreate={(ctx) => <CreateForm ctx={ctx} />}
      createSubmitLabel="Add question"
    />
  );
}
