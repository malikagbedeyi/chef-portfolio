"use client";

import { useRouter } from "next/navigation";
import { Tags } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { SwitchField, TextField } from "@/components/ui/form";
import { CollectionManager, ItemForm, type CreateContext, type PanelContext } from "@/components/admin/CollectionManager";
import { galleryCategorySchema } from "@/lib/validators/gallery";
import { useActionForm } from "@/lib/use-action-form";
import { saveGalleryCategory } from "@/server/actions/gallery";

export type CategoryRow = { id: string; name: string; isVisible: boolean; count: number };

function Fields() {
  return (
    <>
      <TextField name="name" label="Category name" help="Visitors see this on the filter buttons above your gallery, for example “Plated dishes” or “Events”." required maxLength={60} />
      <SwitchField name="isVisible" label="Show on your website" help="Switch off to hide this filter button. The pictures in it stay in your gallery." />
    </>
  );
}

function EditForm({ item, ctx, onSaved }: { item: CategoryRow; ctx: PanelContext; onSaved: () => void }) {
  const { form, submit, saving } = useActionForm({
    schema: galleryCategorySchema,
    defaultValues: { id: item.id, name: item.name, isVisible: item.isVisible },
    action: saveGalleryCategory,
    onSuccess: onSaved,
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
      <Fields />
    </ItemForm>
  );
}

function CreateForm({ ctx, onSaved }: { ctx: CreateContext; onSaved: () => void }) {
  const { form, submit, saving } = useActionForm({
    schema: galleryCategorySchema,
    defaultValues: { name: "", isVisible: true },
    action: saveGalleryCategory,
    onSuccess: () => {
      ctx.close();
      onSaved();
    },
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId: ctx.formId, setDirty: () => undefined, setSaving: ctx.setSaving }}>
      <Fields />
    </ItemForm>
  );
}

/** Add, rename, reorder, show/hide and delete gallery categories. */
export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const refresh = () => router.refresh();
  return (
    <CollectionManager<CategoryRow>
      entity="galleryCategory"
      items={categories}
      getId={(c) => c.id}
      getTitle={(c) => c.name}
      getSubtitle={(c) => `${c.count} ${c.count === 1 ? "picture" : "pictures"}`}
      getVisible={(c) => c.isVisible}
      renderBadges={(c) => (c.isVisible ? null : <Badge>Hidden</Badge>)}
      singular="category"
      addLabel="Add a category"
      canDuplicate={false}
      empty={{ title: "No categories yet", text: "Categories let visitors filter your gallery, for example “Plated dishes”, “Events” or “Behind the scenes”.", icon: <Tags className="size-6" /> }}
      renderEdit={(item, ctx) => <EditForm key={item.id} item={item} ctx={ctx} onSaved={refresh} />}
      renderCreate={(ctx) => <CreateForm ctx={ctx} onSaved={refresh} />}
      createTitle="Add a category"
      createDescription="Give it a short name. You can then move pictures into it."
      createSubmitLabel="Add category"
      panelWidth="md"
      deleteMessage={(c) =>
        c.count > 0
          ? `Delete the category “${c.name}”? The ${c.count} ${c.count === 1 ? "picture" : "pictures"} in it will stay in your gallery, just without a category. This can't be undone.`
          : `Delete the category “${c.name}”? This can't be undone.`
      }
    />
  );
}
