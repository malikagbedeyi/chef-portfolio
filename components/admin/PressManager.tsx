"use client";

import { Newspaper } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { DatePicker } from "@/components/ui/DatePicker";
import { MediaFormField } from "@/components/ui/MediaField";
import { TextField, TextareaField, SwitchField, SelectField, FormField } from "@/components/ui/form";
import { CollectionManager, ItemForm, type CreateContext, type PanelContext } from "@/components/admin/CollectionManager";
import { PRESS_TYPES, PRESS_TYPE_LABEL, pressSchema } from "@/lib/validators/press";
import { useActionForm } from "@/lib/use-action-form";
import type { MediaView } from "@/lib/media";
import { savePress } from "@/server/actions/press";

export type PressRow = {
  id: string;
  type: (typeof PRESS_TYPES)[number];
  outlet: string;
  title: string;
  quote: string;
  url: string;
  /** "YYYY-MM-DD" or "" */
  date: string;
  isVisible: boolean;
  logo: MediaView | null;
};

const TYPE_OPTIONS = PRESS_TYPES.map((t) => ({ value: t, label: PRESS_TYPE_LABEL[t] }));

function monthYear(date: string): string {
  const [y, m] = date.split("-").map(Number);
  return new Date(Date.UTC(y!, (m ?? 1) - 1, 1)).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
}

function PressFields({ logo }: { logo: MediaView | null }) {
  return (
    <>
      <SelectField name="type" label="What kind is it?" help="Choose how it should be labelled on your website." options={TYPE_OPTIONS} />
      <TextField name="outlet" label="Name of the publication or award" help="For example Food & Wine, or James Beard Foundation." required maxLength={160} />
      <TextField name="title" label="Headline or title" help="The article headline, or the name of the award." required maxLength={300} />
      <TextareaField name="quote" label="Short quote (optional)" help="A line from the article that you're proud of." rows={3} maxLength={600} />
      <TextField name="url" label="Link (optional)" help="Where guests can read it, e.g. https://example.com/article." placeholder="https://" maxLength={500} />
      <FormField name="date" label="Date (optional)" help="When it came out. Leave empty if you're not sure.">
        {({ field, id, invalid }) => <DatePicker id={id} value={field.value ?? ""} onChange={field.onChange} invalid={invalid} placeholder="Choose a date" />}
      </FormField>
      <MediaFormField name="logoId" initial={logo} label="Logo (optional)" help="The publication's logo. It's shown in the logo strip on your website." shape="wide" emptyText="Choose a logo" />
      <SwitchField name="isVisible" label="Show on your website" help="Switch off to hide it without deleting it." />
    </>
  );
}

function EditForm({ item, ctx }: { item: PressRow; ctx: PanelContext }) {
  const { form, submit, saving } = useActionForm({
    schema: pressSchema,
    defaultValues: {
      id: item.id,
      type: item.type,
      outlet: item.outlet,
      title: item.title,
      quote: item.quote,
      url: item.url,
      date: item.date,
      logoId: item.logo?.id ?? null,
      isVisible: item.isVisible,
    },
    action: savePress,
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
      <PressFields logo={item.logo} />
    </ItemForm>
  );
}

function CreateForm({ ctx }: { ctx: CreateContext }) {
  const { form, submit, saving } = useActionForm({
    schema: pressSchema,
    defaultValues: { type: "PRESS", outlet: "", title: "", quote: "", url: "", date: "", logoId: null, isVisible: true },
    action: savePress,
    onSuccess: (res) => res.data?.id && ctx.created(res.data.id),
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId: ctx.formId, setDirty: () => undefined, setSaving: ctx.setSaving }}>
      <PressFields logo={null} />
    </ItemForm>
  );
}

export function PressManager({ items, initialEditId }: { items: PressRow[]; initialEditId?: string | null }) {
  return (
    <CollectionManager<PressRow>
      entity="press"
      items={items}
      getId={(p) => p.id}
      getTitle={(p) => p.outlet}
      getSubtitle={(p) => p.title}
      getThumb={items.some((p) => p.logo) ? (p) => p.logo : undefined}
      getVisible={(p) => p.isVisible}
      renderBadges={(p) => (
        <>
          <Badge tone={p.type === "AWARD" ? "amber" : p.type === "FEATURE" ? "blue" : "neutral"}>{PRESS_TYPE_LABEL[p.type]}</Badge>
          {p.date && <Badge>{monthYear(p.date)}</Badge>}
          {!p.isVisible && <Badge tone="amber">Hidden</Badge>}
        </>
      )}
      singular="press item"
      addLabel="Add press or an award"
      initialEditId={initialEditId}
      empty={{ title: "Nothing here yet", text: "Add articles, features and awards. They show guests that others trust your cooking.", icon: <Newspaper className="size-6" /> }}
      renderEdit={(item, ctx) => <EditForm key={item.id} item={item} ctx={ctx} />}
      renderCreate={(ctx) => <CreateForm ctx={ctx} />}
      createTitle="Add press or an award"
      createSubmitLabel="Add"
    />
  );
}
