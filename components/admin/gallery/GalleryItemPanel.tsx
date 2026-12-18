"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Controller, useFormContext } from "react-hook-form";
import { AlertTriangle, Replace, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Field } from "@/components/ui/Field";
import { MediaThumb } from "@/components/ui/MediaImage";
import { MediaPicker } from "@/components/ui/MediaPicker";
import { Select } from "@/components/ui/Select";
import { SidePanel } from "@/components/ui/SidePanel";
import { FormField, SwitchField, TextField } from "@/components/ui/form";
import { ItemForm } from "@/components/admin/CollectionManager";
import { galleryItemSchema } from "@/lib/validators/gallery";
import { notify, useActionForm } from "@/lib/use-action-form";
import { bulkDeleteGalleryItems, saveGalleryItem } from "@/server/actions/gallery";
import type { MediaView } from "@/lib/media";

export type GalleryRow = {
  id: string;
  title: string | null;
  categoryId: string | null;
  isFeatured: boolean;
  isVisible: boolean;
  media: MediaView;
};
export type CategoryOption = { id: string; name: string };

type Props = {
  item: GalleryRow | null;
  categories: CategoryOption[];
  onClose: () => void;
  onSaved: () => void;
  onRemoved: (id: string) => void;
};

/** Side panel to edit one gallery item. */
export function GalleryItemPanel({ item, categories, onClose, onSaved, onRemoved }: Props) {
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const formId = useId();
  // Keep showing the last item while the panel slides out.
  const [shown, setShown] = useState<GalleryRow | null>(item);
  if (item && item !== shown) setShown(item);

  const close = () => {
    setDirty(false);
    setSaving(false);
    onClose();
  };

  return (
    <SidePanel
      open={!!item}
      onClose={close}
      title={shown?.title || "Gallery item"}
      subtitle="Change how this picture appears in your gallery."
      dirty={dirty}
      footer={(requestClose) => (
        <>
          <Button variant="secondary" onClick={requestClose}>{dirty ? "Cancel" : "Close"}</Button>
          <Button type="submit" form={formId} loading={saving} disabled={!item}>Save changes</Button>
        </>
      )}
    >
      {shown && (
        <ItemBody
          key={shown.id}
          item={shown}
          categories={categories}
          formId={formId}
          setDirty={setDirty}
          setSaving={setSaving}
          onSaved={onSaved}
          onRemoved={() => {
            close();
            onRemoved(shown.id);
          }}
        />
      )}
    </SidePanel>
  );
}

function ItemBody({
  item,
  categories,
  formId,
  setDirty,
  setSaving,
  onSaved,
  onRemoved,
}: {
  item: GalleryRow;
  categories: CategoryOption[];
  formId: string;
  setDirty: (d: boolean) => void;
  setSaving: (s: boolean) => void;
  onSaved: () => void;
  onRemoved: () => void;
}) {
  const [askRemove, setAskRemove] = useState(false);
  const { form, submit, saving } = useActionForm({
    schema: galleryItemSchema,
    defaultValues: {
      id: item.id,
      mediaId: item.media.id,
      title: item.title ?? "",
      categoryId: item.categoryId,
      isFeatured: item.isFeatured,
      isVisible: item.isVisible,
    },
    action: saveGalleryItem,
    onSuccess: onSaved,
  });

  async function remove() {
    const res = notify(await bulkDeleteGalleryItems({ ids: [item.id] }));
    if (res.ok) onRemoved();
    else setAskRemove(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId, setDirty, setSaving }}>
        <PhotoField initial={item.media} />
        <TextField name="title" label="Title" help="Optional. A short name shown with the picture when a visitor opens it." maxLength={120} />
        <FormField name="categoryId" label="Category" help="Visitors can filter your gallery by category.">
          {({ field, id }) => (
            <Select
              id={id}
              value={field.value ?? ""}
              onChange={(v) => field.onChange(v || null)}
              options={[{ value: "", label: "No category" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
            />
          )}
        </FormField>
        <SwitchField name="isFeatured" label="Featured" help="Your best pictures. Featured pictures can be shown first or in highlighted spots on your website." />
        <SwitchField name="isVisible" label="Show on your website" help="Switch off to hide it without removing it." />
      </ItemForm>

      <div className="border-t border-border pt-5">
        <Button variant="ghost" className="text-red-700" onClick={() => setAskRemove(true)}>
          <Trash2 className="size-4" /> Remove from gallery
        </Button>
        <p className="mt-1 text-[0.8rem] text-muted">The file stays in your Media Library, so you can add it back later.</p>
      </div>

      <ConfirmDialog
        open={askRemove}
        onClose={() => setAskRemove(false)}
        onConfirm={remove}
        title="Remove this from your gallery?"
        message="It will disappear from your gallery page. The picture itself stays in your Media Library, so you can add it back any time."
        confirmLabel="Yes, remove it"
      />
    </div>
  );
}

function PhotoField({ initial }: { initial: MediaView }) {
  const { control } = useFormContext();
  const [view, setView] = useState(initial);
  const [open, setOpen] = useState(false);
  const noun = view.kind === "VIDEO" ? "video" : "picture";
  return (
    <Controller
      control={control}
      name="mediaId"
      render={({ field }) => (
        <Field label="Picture" help="This is the photo or video shown in your gallery.">
          <div className="flex flex-col items-start gap-3">
            <MediaThumb media={view} className="aspect-video w-full max-w-md rounded-theme" sizes="448px" />
            <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
              <Replace className="size-4" /> Change picture
            </Button>
          </div>
          {!view.alt.trim() && (
            <p className="flex items-start gap-1.5 rounded-theme-sm bg-amber-50 px-3 py-2 text-[0.82rem] text-amber-800">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>
                This {noun} has no description yet, so people who can&apos;t see it (and Google) won&apos;t know what it shows.{" "}
                <Link href={`/admin/media?open=${view.id}`} target="_blank" className="font-semibold underline underline-offset-2">
                  Add a description in the Media Library
                </Link>{" "}
                (opens in a new tab).
              </span>
            </p>
          )}
          <MediaPicker
            open={open}
            onClose={() => setOpen(false)}
            onSelect={(m) => {
              setView(m);
              field.onChange(m.id);
            }}
            selectedId={view.id}
            title="Choose a photo or video"
          />
        </Field>
      )}
    />
  );
}
