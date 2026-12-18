"use client";

import { ConciergeBell } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MediaFormField } from "@/components/ui/MediaField";
import { StringListField } from "@/components/ui/StringListField";
import { TextField, TextareaField, SwitchField, FormField } from "@/components/ui/form";
import { CollectionManager, ItemForm, type CreateContext, type PanelContext } from "@/components/admin/CollectionManager";
import { WebAddressField } from "@/components/admin/WebAddressField";
import { serviceCreateSchema, serviceSchema } from "@/lib/validators/service";
import { useActionForm } from "@/lib/use-action-form";
import type { MediaView } from "@/lib/media";
import { createService, saveService } from "@/server/actions/services";

export type ServiceRow = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  priceLabel: string;
  duration: string;
  guests: string;
  includes: string[];
  ctaLabel: string;
  isFeatured: boolean;
  isVisible: boolean;
  media: MediaView | null;
};

function EditForm({ item, ctx }: { item: ServiceRow; ctx: PanelContext }) {
  const { form, submit, saving } = useActionForm({
    schema: serviceSchema,
    defaultValues: {
      id: item.id,
      title: item.title,
      slug: item.slug,
      summary: item.summary,
      description: item.description,
      mediaId: item.media?.id ?? null,
      priceLabel: item.priceLabel,
      duration: item.duration,
      guests: item.guests,
      includes: item.includes,
      ctaLabel: item.ctaLabel,
      isFeatured: item.isFeatured,
      isVisible: item.isVisible,
    },
    action: saveService,
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
      <MediaFormField name="mediaId" initial={item.media} label="Photo" help="The main picture for this experience." shape="wide" />
      <TextField name="title" label="Name of the experience" help="For example Private dinner at home." required maxLength={120} />
      <WebAddressField source="title" help="The end of this experience's web address, e.g. /experiences/private-dinner" />
      <TextareaField name="summary" label="Short summary" help="One or two sentences shown on the cards." rows={2} required maxLength={300} />
      <TextareaField name="description" label="Full description" help="Everything a guest should know. Line breaks are kept." rows={7} required maxLength={5000} />
      <TextField name="priceLabel" label="Price" help="Shown as written, e.g. “From $150 per guest” or “Price on request”." maxLength={80} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="duration" label="How long" help="For example 4–5 hours." maxLength={60} />
        <TextField name="guests" label="How many guests" help="For example 2–20 guests." maxLength={60} />
      </div>
      <FormField name="includes" label="What's included" help="One line for each thing. Drag to change the order.">
        {({ field }) => <StringListField value={field.value ?? []} onChange={field.onChange} addLabel="Add a line" placeholder="e.g. Menu planning and shopping" />}
      </FormField>
      <TextField name="ctaLabel" label="Button text" help="The words on the booking button, e.g. Enquire." maxLength={40} />
      <SwitchField name="isFeatured" label="Feature on the Home page" help="Shows this experience in the Experiences section on Home." />
      <SwitchField name="isVisible" label="Show on your website" help="Switch off to hide it without deleting it." />
    </ItemForm>
  );
}

function CreateForm({ ctx }: { ctx: CreateContext }) {
  const { form, submit, saving } = useActionForm({
    schema: serviceCreateSchema,
    defaultValues: { title: "", summary: "", mediaId: null },
    action: createService,
    onSuccess: (res) => res.data?.id && ctx.created(res.data.id),
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId: ctx.formId, setDirty: () => undefined, setSaving: ctx.setSaving }}>
      <TextField name="title" label="Name of the experience" help="For example Private dinner at home." required maxLength={120} />
      <TextareaField name="summary" label="Short summary" help="One or two sentences. You can polish it later." rows={2} required maxLength={300} />
      <MediaFormField name="mediaId" initial={null} label="Photo" help="You can add or change it later." shape="wide" />
    </ItemForm>
  );
}

export function ServiceManager({ items, initialEditId }: { items: ServiceRow[]; initialEditId?: string | null }) {
  return (
    <CollectionManager<ServiceRow>
      entity="service"
      items={items}
      getId={(s) => s.id}
      getTitle={(s) => s.title}
      getSubtitle={(s) => [s.priceLabel, s.summary].filter(Boolean).join(" · ")}
      getThumb={(s) => s.media}
      getVisible={(s) => s.isVisible}
      renderBadges={(s) => (
        <>
          {s.isFeatured && <Badge tone="blue">Featured on Home</Badge>}
          {!s.isVisible && <Badge tone="amber">Hidden</Badge>}
        </>
      )}
      singular="experience"
      addLabel="Add an experience"
      panelWidth="lg"
      initialEditId={initialEditId}
      empty={{ title: "No experiences yet", text: "Add the ways guests can book you, like a private dinner or a cooking class.", icon: <ConciergeBell className="size-6" /> }}
      renderEdit={(item, ctx) => <EditForm key={item.id} item={item} ctx={ctx} />}
      renderCreate={(ctx) => <CreateForm ctx={ctx} />}
      createDescription="Start with the basics. You'll add the price and details on the next step. It stays hidden until you switch it on."
    />
  );
}
