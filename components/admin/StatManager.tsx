"use client";

import { Hash } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { Badge } from "@/components/ui/Badge";
import { TextField, SwitchField } from "@/components/ui/form";
import { CollectionManager, ItemForm, type CreateContext, type PanelContext } from "@/components/admin/CollectionManager";
import { statSchema } from "@/lib/validators/stat";
import { useActionForm } from "@/lib/use-action-form";
import { saveStat } from "@/server/actions/numbers";

export type StatRow = { id: string; value: string; label: string; isVisible: boolean };

/** Shows the number the way it will look on the website, as you type. */
function StatPreview() {
  const { control } = useFormContext();
  const [value, label] = useWatch({ control, name: ["value", "label"] }) as [string | undefined, string | undefined];
  return (
    <div aria-live="polite" className="rounded-theme-lg border border-border bg-background px-6 py-8 text-center">
      <p className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">Preview</p>
      <p className="font-heading text-5xl leading-none text-primary">{value?.trim() || "14"}</p>
      <p className="mx-auto mt-3 max-w-[16rem] text-[0.9rem] text-muted">{label?.trim() || "Years in professional kitchens"}</p>
    </div>
  );
}

function StatFields() {
  return (
    <>
      <StatPreview />
      <TextField name="value" label="The number" help="Type it exactly as it should appear, like 14, 600+ or 3,000." required maxLength={20} />
      <TextField name="label" label="What it counts" help="A few words under the number, like Years in professional kitchens." required maxLength={100} />
      <SwitchField name="isVisible" label="Show on your website" help="Switch off to hide it without deleting it." />
    </>
  );
}

function EditForm({ item, ctx }: { item: StatRow; ctx: PanelContext }) {
  const { form, submit, saving } = useActionForm({
    schema: statSchema,
    defaultValues: { id: item.id, value: item.value, label: item.label, isVisible: item.isVisible },
    action: saveStat,
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
      <StatFields />
    </ItemForm>
  );
}

function CreateForm({ ctx }: { ctx: CreateContext }) {
  const { form, submit, saving } = useActionForm({
    schema: statSchema,
    defaultValues: { value: "", label: "", isVisible: true },
    action: saveStat,
    onSuccess: (res) => res.data?.id && ctx.created(res.data.id),
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId: ctx.formId, setDirty: () => undefined, setSaving: ctx.setSaving }}>
      <StatFields />
    </ItemForm>
  );
}

export function StatManager({ items, initialEditId }: { items: StatRow[]; initialEditId?: string | null }) {
  return (
    <CollectionManager<StatRow>
      entity="stat"
      items={items}
      getId={(s) => s.id}
      getTitle={(s) => s.value}
      getSubtitle={(s) => s.label}
      getVisible={(s) => s.isVisible}
      renderBadges={(s) => (s.isVisible ? null : <Badge tone="amber">Hidden</Badge>)}
      singular="number"
      addLabel="Add a number"
      initialEditId={initialEditId}
      empty={{ title: "No numbers yet", text: "Add a few proud numbers, like years of experience or events cooked. They show up as big figures on your website.", icon: <Hash className="size-6" /> }}
      renderEdit={(item, ctx) => <EditForm key={item.id} item={item} ctx={ctx} />}
      renderCreate={(ctx) => <CreateForm ctx={ctx} />}
      createSubmitLabel="Add number"
      panelTitle={(s) => `${s.value} ${s.label}`}
    />
  );
}
