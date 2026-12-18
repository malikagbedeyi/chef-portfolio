"use client";

import { Quote } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MediaFormField } from "@/components/ui/MediaField";
import { StarRating } from "@/components/ui/StarRating";
import { TextField, TextareaField, SwitchField, FormField } from "@/components/ui/form";
import { CollectionManager, ItemForm, type CreateContext, type PanelContext } from "@/components/admin/CollectionManager";
import { reviewSchema } from "@/lib/validators/review";
import { useActionForm } from "@/lib/use-action-form";
import type { MediaView } from "@/lib/media";
import { saveReview } from "@/server/actions/reviews";

export type ReviewRow = {
  id: string;
  quote: string;
  author: string;
  role: string;
  rating: number;
  isFeatured: boolean;
  isVisible: boolean;
  avatar: MediaView | null;
};

function ReviewFields({ avatar }: { avatar: MediaView | null }) {
  return (
    <>
      <TextareaField name="quote" label="What they said" help="Their words, as they wrote or said them." rows={5} required maxLength={1200} />
      <TextField name="author" label="Guest name" help="For example Amara O." required maxLength={120} />
      <TextField name="role" label="Who they are (optional)" help="For example Host, private dinner for 12." maxLength={160} />
      <FormField name="rating" label="Star rating" help="Click a star, or use the arrow keys.">
        {({ field, id }) => <StarRating id={id} size="lg" value={Number(field.value) || 0} onChange={field.onChange} label="Star rating" />}
      </FormField>
      <MediaFormField name="avatarId" initial={avatar} label="Small photo (optional)" help="A little portrait of the guest. Leave empty to show their initials." shape="square" />
      <SwitchField name="isFeatured" label="Feature on the Home page" help="Shows this review in the Guest reviews section on Home." />
      <SwitchField name="isVisible" label="Show on your website" help="Switch off to hide it without deleting it." />
    </>
  );
}

function EditForm({ item, ctx }: { item: ReviewRow; ctx: PanelContext }) {
  const { form, submit, saving } = useActionForm({
    schema: reviewSchema,
    defaultValues: {
      id: item.id,
      quote: item.quote,
      author: item.author,
      role: item.role,
      avatarId: item.avatar?.id ?? null,
      rating: item.rating,
      isFeatured: item.isFeatured,
      isVisible: item.isVisible,
    },
    action: saveReview,
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
      <ReviewFields avatar={item.avatar} />
    </ItemForm>
  );
}

function CreateForm({ ctx }: { ctx: CreateContext }) {
  const { form, submit, saving } = useActionForm({
    schema: reviewSchema,
    defaultValues: { quote: "", author: "", role: "", avatarId: null, rating: 5, isFeatured: true, isVisible: true },
    action: saveReview,
    onSuccess: (res) => res.data?.id && ctx.created(res.data.id),
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId: ctx.formId, setDirty: () => undefined, setSaving: ctx.setSaving }}>
      <ReviewFields avatar={null} />
    </ItemForm>
  );
}

export function ReviewManager({ items, initialEditId }: { items: ReviewRow[]; initialEditId?: string | null }) {
  return (
    <CollectionManager<ReviewRow>
      entity="testimonial"
      items={items}
      getId={(r) => r.id}
      getTitle={(r) => r.author}
      getSubtitle={(r) => `“${r.quote}”`}
      getVisible={(r) => r.isVisible}
      renderBadges={(r) => (
        <>
          <StarRating value={r.rating} readOnly size="sm" />
          {r.role && <Badge>{r.role}</Badge>}
          {r.isFeatured && <Badge tone="blue">Featured on Home</Badge>}
          {!r.isVisible && <Badge tone="amber">Hidden</Badge>}
        </>
      )}
      singular="review"
      initialEditId={initialEditId}
      empty={{ title: "No reviews yet", text: "Add kind words from guests. They build trust with people thinking of booking you.", icon: <Quote className="size-6" /> }}
      renderEdit={(item, ctx) => <EditForm key={item.id} item={item} ctx={ctx} />}
      renderCreate={(ctx) => <CreateForm ctx={ctx} />}
      createSubmitLabel="Add review"
      panelTitle={(r) => `Review from ${r.author}`}
    />
  );
}
