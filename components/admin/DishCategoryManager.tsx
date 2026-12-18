"use client";

import { LayoutList } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { TextField, TextareaField, SwitchField } from "@/components/ui/form";
import { CollectionManager, ItemForm, type CreateContext, type PanelContext } from "@/components/admin/CollectionManager";
import { dishCategorySchema } from "@/lib/validators/dish";
import { useActionForm } from "@/lib/use-action-form";
import { saveDishCategory } from "@/server/actions/dishes";

export type DishCategoryRow = { id: string; name: string; description: string; isVisible: boolean; dishCount: number };

function Fields() {
  return (
    <>
      <TextField name="name" label="Section name" help="For example Starters, Mains or Desserts." required maxLength={80} />
      <TextareaField name="description" label="Short introduction (optional)" help="A line or two shown above the dishes in this section." rows={3} maxLength={400} />
      <SwitchField name="isVisible" label="Show on your website" help="Switch off to hide the whole section. Its dishes stay saved." />
      <p className="rounded-theme border border-border bg-surface px-4 py-3 text-[0.82rem] text-muted">
        If you delete a section, its dishes are kept. They simply move to “No section”.
      </p>
    </>
  );
}

function EditForm({ item, ctx }: { item: DishCategoryRow; ctx: PanelContext }) {
  const { form, submit, saving } = useActionForm({
    schema: dishCategorySchema,
    defaultValues: { id: item.id, name: item.name, description: item.description, isVisible: item.isVisible },
    action: saveDishCategory,
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
      <Fields />
    </ItemForm>
  );
}

function CreateForm({ ctx }: { ctx: CreateContext }) {
  const { form, submit, saving } = useActionForm({
    schema: dishCategorySchema,
    defaultValues: { name: "", description: "", isVisible: true },
    action: saveDishCategory,
    onSuccess: (res) => res.data?.id && ctx.created(res.data.id),
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId: ctx.formId, setDirty: () => undefined, setSaving: ctx.setSaving }}>
      <TextField name="name" label="Section name" help="For example Starters, Mains or Desserts." required maxLength={80} />
    </ItemForm>
  );
}

export function DishCategoryManager({ items }: { items: DishCategoryRow[] }) {
  return (
    <CollectionManager<DishCategoryRow>
      entity="dishCategory"
      items={items}
      getId={(c) => c.id}
      getTitle={(c) => c.name}
      getSubtitle={(c) => `${c.dishCount} ${c.dishCount === 1 ? "dish" : "dishes"}${c.description ? ` · ${c.description}` : ""}`}
      getVisible={(c) => c.isVisible}
      renderBadges={(c) => (c.isVisible ? null : <Badge>Hidden</Badge>)}
      singular="menu section"
      addLabel="Add a menu section"
      empty={{ title: "No menu sections yet", text: "Sections group your dishes on the menu, like Starters, Mains and Desserts.", icon: <LayoutList className="size-6" /> }}
      renderEdit={(item, ctx) => <EditForm key={item.id} item={item} ctx={ctx} />}
      renderCreate={(ctx) => <CreateForm ctx={ctx} />}
      createSubmitLabel="Add section"
      createDescription="Give it a name. You can add a short introduction on the next step."
      deleteMessage={(c) =>
        `“${c.name}” will be removed from your menu. ${c.dishCount > 0 ? `Its ${c.dishCount} ${c.dishCount === 1 ? "dish is" : "dishes are"} kept and will show as “No section”.` : "It has no dishes in it."} This can't be undone. If you only want to hide it for now, use the switch instead.`
      }
    />
  );
}
