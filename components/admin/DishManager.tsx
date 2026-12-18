"use client";

import { useMemo, useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { TagsInput } from "@/components/ui/TagsInput";
import { MediaFormField } from "@/components/ui/MediaField";
import { TextField, TextareaField, SwitchField, SelectField, FormField } from "@/components/ui/form";
import { CollectionManager, ItemForm, type CreateContext, type PanelContext } from "@/components/admin/CollectionManager";
import { DishCategoryManager, type DishCategoryRow } from "@/components/admin/DishCategoryManager";
import { WebAddressField } from "@/components/admin/WebAddressField";
import { DIETARY_SUGGESTIONS, dishCreateSchema, dishSchema } from "@/lib/validators/dish";
import { useActionForm } from "@/lib/use-action-form";
import type { MediaView } from "@/lib/media";
import { cn } from "@/lib/cn";
import { createDish, saveDish } from "@/server/actions/dishes";

export type DishRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  story: string;
  categoryId: string | null;
  dietary: string[];
  isSignature: boolean;
  isFeatured: boolean;
  isVisible: boolean;
  media: MediaView | null;
};

const ALL = "all";
const NONE = "none";

function sectionOptions(categories: DishCategoryRow[]) {
  return [{ value: "", label: "No section" }, ...categories.map((c) => ({ value: c.id, label: c.name }))];
}

function EditForm({ item, ctx, categories }: { item: DishRow; ctx: PanelContext; categories: DishCategoryRow[] }) {
  const { form, submit, saving } = useActionForm({
    schema: dishSchema,
    defaultValues: {
      id: item.id,
      name: item.name,
      slug: item.slug,
      description: item.description,
      story: item.story,
      categoryId: item.categoryId ?? "",
      mediaId: item.media?.id ?? null,
      dietary: item.dietary,
      isSignature: item.isSignature,
      isFeatured: item.isFeatured,
      isVisible: item.isVisible,
    },
    action: saveDish,
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
      <MediaFormField name="mediaId" initial={item.media} label="Photo" help="A close, well-lit photo of the plated dish works best." shape="wide" />
      <TextField name="name" label="Dish name" help="How it appears on your menu." required maxLength={120} />
      <WebAddressField source="name" help="The end of this dish's web address, e.g. /menus/lamb-shoulder" />
      <TextareaField name="description" label="Short description" help="One or two sentences that make guests hungry." rows={3} required maxLength={600} />
      <TextareaField name="story" label="The story behind it" help="Optional. A longer note shown when a guest opens the dish." rows={5} maxLength={3000} />
      <SelectField name="categoryId" label="Menu section" help="Where this dish sits on your menu." options={sectionOptions(categories)} />
      <FormField name="dietary" label="Dietary tags" help="Shown as small labels so guests can spot what suits them. Tap a suggestion or type your own.">
        {({ field, id }) => <TagsInput id={id} value={field.value ?? []} onChange={field.onChange} suggestions={DIETARY_SUGGESTIONS} placeholder="Type a tag and press Enter" />}
      </FormField>
      <SwitchField name="isSignature" label="Mark as a signature dish" help="Signature dishes get a special label and are shown first." />
      <SwitchField name="isFeatured" label="Show on the Home page" help="Features this dish in the Signature dishes section on Home." />
      <SwitchField name="isVisible" label="Show on your website" help="Switch off to hide it without deleting it." />
    </ItemForm>
  );
}

function CreateForm({ ctx, categories, defaultCategory }: { ctx: CreateContext; categories: DishCategoryRow[]; defaultCategory: string }) {
  const { form, submit, saving } = useActionForm({
    schema: dishCreateSchema,
    defaultValues: { name: "", categoryId: defaultCategory, mediaId: null },
    action: createDish,
    onSuccess: (res) => res.data?.id && ctx.created(res.data.id),
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId: ctx.formId, setDirty: () => undefined, setSaving: ctx.setSaving }}>
      <TextField name="name" label="Dish name" help="How it appears on your menu." required maxLength={120} />
      <SelectField name="categoryId" label="Menu section" help="Where this dish sits on your menu." options={sectionOptions(categories)} />
      <MediaFormField name="mediaId" initial={null} label="Photo" help="You can add or change it later." shape="wide" />
    </ItemForm>
  );
}

function FilterChips({ categories, dishes, value, onChange }: { categories: DishCategoryRow[]; dishes: DishRow[]; value: string; onChange: (v: string) => void }) {
  const count = (id: string) => dishes.filter((d) => (id === NONE ? d.categoryId === null : d.categoryId === id)).length;
  const chips = [
    { value: ALL, label: "All", n: dishes.length },
    ...categories.map((c) => ({ value: c.id, label: c.name, n: count(c.id) })),
    ...(count(NONE) > 0 ? [{ value: NONE, label: "No section", n: count(NONE) }] : []),
  ];
  return (
    <div role="group" aria-label="Filter dishes by menu section" className="flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <button
          key={c.value}
          type="button"
          aria-pressed={value === c.value}
          onClick={() => onChange(c.value)}
          className={cn(
            "rounded-full border px-3 py-1 text-[0.84rem] font-semibold transition",
            value === c.value ? "border-primary bg-primary text-on-primary" : "border-border-strong/40 bg-surface text-muted hover:border-primary hover:text-primary",
          )}
        >
          {c.label} <span className={cn("ml-0.5 text-xs font-medium", value === c.value ? "opacity-80" : "opacity-70")}>{c.n}</span>
        </button>
      ))}
    </div>
  );
}

export function DishManager({ dishes, categories, initialEditId }: { dishes: DishRow[]; categories: DishCategoryRow[]; initialEditId?: string | null }) {
  const [tab, setTab] = useState("dishes");
  const [filter, setFilter] = useState(ALL);
  const nameOf = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  // A section that was deleted while it was selected falls back to "All".
  const activeFilter = filter === ALL || filter === NONE || nameOf.has(filter) ? filter : ALL;
  const shown = useMemo(
    () => (activeFilter === ALL ? dishes : dishes.filter((d) => (activeFilter === NONE ? d.categoryId === null : d.categoryId === activeFilter))),
    [dishes, activeFilter],
  );
  const singleSection = activeFilter !== ALL;

  return (
    <div>
      <Tabs
        label="Menus and dishes"
        value={tab}
        onChange={setTab}
        className="mb-6"
        tabs={[
          { value: "dishes", label: "Dishes", badge: dishes.length },
          { value: "sections", label: "Menu sections", badge: categories.length },
        ]}
      />
      {tab === "dishes" ? (
        <div role="tabpanel" id="panel-dishes" aria-labelledby="tab-dishes">
          <CollectionManager<DishRow>
            key="dishes"
            entity="dish"
            items={shown}
            getId={(d) => d.id}
            getTitle={(d) => d.name}
            getSubtitle={(d) => d.description}
            getThumb={(d) => d.media}
            getVisible={(d) => d.isVisible}
            renderBadges={(d) => (
              <>
                {d.categoryId && nameOf.get(d.categoryId) && <Badge>{nameOf.get(d.categoryId)}</Badge>}
                {d.isSignature && <Badge tone="primary">Signature</Badge>}
                {d.isFeatured && <Badge tone="blue">Featured on Home</Badge>}
                {!d.isVisible && <Badge tone="amber">Hidden</Badge>}
              </>
            )}
            singular="dish"
            panelWidth="lg"
            empty={
              dishes.length === 0
                ? { title: "No dishes yet", text: "Add your first dish with a photo and a short description. Guests browse these on your Menus page.", icon: <UtensilsCrossed className="size-6" /> }
                : { title: "No dishes here yet", text: "Nothing is in this menu section. Add a dish, or pick another section above.", icon: <UtensilsCrossed className="size-6" /> }
            }
            toolbar={<FilterChips categories={categories} dishes={dishes} value={activeFilter} onChange={setFilter} />}
            reorderDisabled={!singleSection}
            initialEditId={initialEditId}
            renderEdit={(item, ctx) => <EditForm key={item.id} item={item} ctx={ctx} categories={categories} />}
            renderCreate={(ctx) => <CreateForm ctx={ctx} categories={categories} defaultCategory={activeFilter !== ALL && activeFilter !== NONE ? activeFilter : ""} />}
            createDescription="Start with the basics. You'll add the description and details on the next step. The dish stays hidden until you switch it on."
            createSubmitLabel="Add and continue"
          />
          {dishes.length > 1 && !singleSection && (
            <p className="mt-3 text-[0.82rem] text-muted">To change the order of your dishes, pick a menu section above, then drag the handles.</p>
          )}
        </div>
      ) : (
        <div role="tabpanel" id="panel-sections" aria-labelledby="tab-sections">
          <p className="mb-4 max-w-2xl text-[0.88rem] text-muted">
            Sections group your dishes on the menu. Drag to change their order. If you delete a section, its dishes are kept and show as “No section”.
          </p>
          <DishCategoryManager items={categories} />
        </div>
      )}
    </div>
  );
}
