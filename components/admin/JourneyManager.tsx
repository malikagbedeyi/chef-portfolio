"use client";

import { Milestone } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MediaFormField } from "@/components/ui/MediaField";
import { TextField, TextareaField, SwitchField } from "@/components/ui/form";
import { CollectionManager, ItemForm, type CreateContext, type PanelContext } from "@/components/admin/CollectionManager";
import { journeySchema } from "@/lib/validators/journey";
import { useActionForm } from "@/lib/use-action-form";
import type { MediaView } from "@/lib/media";
import { saveJourneyStep } from "@/server/actions/journey";

export type JourneyRow = { id: string; year: string; title: string; place: string; description: string; isVisible: boolean; media: MediaView | null };

function JourneyFields({ media }: { media: MediaView | null }) {
  return (
    <>
      <TextField name="year" label="Year" help="A single year like 2014, or a range like 2014–2017." required maxLength={30} />
      <TextField name="title" label="What happened" help="For example Head chef at Maison Verte." required maxLength={160} />
      <TextField name="place" label="Where (optional)" help="The restaurant, city or country." maxLength={120} />
      <TextareaField name="description" label="The story" help="A few sentences about this chapter of your career." rows={5} required maxLength={1500} />
      <MediaFormField name="mediaId" initial={media} label="Photo (optional)" help="A picture from that time." shape="wide" />
      <SwitchField name="isVisible" label="Show on your website" help="Switch off to hide it without deleting it." />
    </>
  );
}

function EditForm({ item, ctx }: { item: JourneyRow; ctx: PanelContext }) {
  const { form, submit, saving } = useActionForm({
    schema: journeySchema,
    defaultValues: { id: item.id, year: item.year, title: item.title, place: item.place, description: item.description, mediaId: item.media?.id ?? null, isVisible: item.isVisible },
    action: saveJourneyStep,
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
      <JourneyFields media={item.media} />
    </ItemForm>
  );
}

function CreateForm({ ctx }: { ctx: CreateContext }) {
  const { form, submit, saving } = useActionForm({
    schema: journeySchema,
    defaultValues: { year: "", title: "", place: "", description: "", mediaId: null, isVisible: true },
    action: saveJourneyStep,
    onSuccess: (res) => res.data?.id && ctx.created(res.data.id),
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId: ctx.formId, setDirty: () => undefined, setSaving: ctx.setSaving }}>
      <JourneyFields media={null} />
    </ItemForm>
  );
}

export function JourneyManager({ items, initialEditId }: { items: JourneyRow[]; initialEditId?: string | null }) {
  return (
    <CollectionManager<JourneyRow>
      entity="timeline"
      items={items}
      getId={(j) => j.id}
      getTitle={(j) => j.title}
      getSubtitle={(j) => [j.place, j.description].filter(Boolean).join(" · ")}
      getThumb={(j) => j.media}
      getVisible={(j) => j.isVisible}
      renderBadges={(j) => (
        <>
          <Badge tone="primary">{j.year}</Badge>
          {!j.isVisible && <Badge tone="amber">Hidden</Badge>}
        </>
      )}
      singular="step"
      addLabel="Add a step"
      initialEditId={initialEditId}
      empty={{ title: "Your journey starts here", text: "Add the key moments of your career, from your first kitchen to today. Drag to put them in order.", icon: <Milestone className="size-6" /> }}
      renderEdit={(item, ctx) => <EditForm key={item.id} item={item} ctx={ctx} />}
      renderCreate={(ctx) => <CreateForm ctx={ctx} />}
      createTitle="Add a step to your journey"
      createSubmitLabel="Add step"
      panelTitle={(j) => `${j.year}: ${j.title}`}
    />
  );
}
