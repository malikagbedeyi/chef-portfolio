"use client";

import { Menu as MenuIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { TextField, SwitchField, LinkFormField } from "@/components/ui/form";
import { CollectionManager, ItemForm, type CreateContext, type PanelContext } from "@/components/admin/CollectionManager";
import { NavPreview } from "@/components/admin/navigation/NavPreview";
import { navItemSchema } from "@/lib/validators/navigation";
import { useActionForm } from "@/lib/use-action-form";
import { PAGE_LINKS } from "@/lib/site-links";
import { saveNavItem } from "@/server/actions/navigation";

export type NavRow = { id: string; label: string; href: string; isButton: boolean; newTab: boolean; isVisible: boolean };

function describeLink(href: string) {
  const page = PAGE_LINKS.find((p) => p.href === href);
  return page ? `Goes to your ${page.label} page` : `Goes to ${href}`;
}

function LabelAndLink() {
  return (
    <>
      <TextField name="label" label="Menu text" help="The word visitors see in the menu, like “About”." required maxLength={40} />
      <LinkFormField name="href" label="Where it goes" help="Pick one of your pages, or choose “Another web address…” for anything else." required allowEmpty={false} />
    </>
  );
}

function EditForm({ item, ctx }: { item: NavRow; ctx: PanelContext }) {
  const { form, submit, saving } = useActionForm({
    schema: navItemSchema,
    defaultValues: { id: item.id, label: item.label, href: item.href, isButton: item.isButton, newTab: item.newTab, isVisible: item.isVisible },
    action: saveNavItem,
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={ctx}>
      <LabelAndLink />
      <SwitchField name="isButton" label="Show as the highlighted button" help="Makes this link stand out as a button, like “Book the Chef”. Only one link can be the button: turning this on turns it off for the others." />
      <SwitchField name="newTab" label="Open in a new tab" help="Good for links to other websites, so visitors don't leave yours." />
      <SwitchField name="isVisible" label="Show in the menu" help="Switch off to hide it without deleting it." />
    </ItemForm>
  );
}

function CreateForm({ ctx }: { ctx: CreateContext }) {
  const { form, submit, saving } = useActionForm({
    schema: navItemSchema,
    defaultValues: { label: "", href: "/", isButton: false, newTab: false, isVisible: true },
    action: saveNavItem,
    successMessage: "Menu link added.",
    onSuccess: (res) => res.data?.id && ctx.created(res.data.id),
  });
  return (
    <ItemForm form={form} submit={submit} saving={saving} ctx={{ formId: ctx.formId, setDirty: () => undefined, setSaving: ctx.setSaving }}>
      <LabelAndLink />
    </ItemForm>
  );
}

export function NavigationManager({ items, hiddenHrefs }: { items: NavRow[]; hiddenHrefs: string[] }) {
  return (
    <>
      <NavPreview items={items} hiddenHrefs={hiddenHrefs} />
      <CollectionManager<NavRow>
        entity="nav"
        items={items}
        getId={(n) => n.id}
        getTitle={(n) => n.label}
        getSubtitle={(n) => describeLink(n.href)}
        getVisible={(n) => n.isVisible}
        canDuplicate={false}
        renderBadges={(n) => (
          <>
            {n.isButton && <Badge tone="primary">Highlighted button</Badge>}
            {n.newTab && <Badge>New tab</Badge>}
            {hiddenHrefs.includes(n.href) && <Badge tone="amber">Hidden: its page is switched off</Badge>}
          </>
        )}
        singular="menu link"
        addLabel="Add a menu link"
        empty={{ title: "No menu links yet", text: "Add the pages you want visitors to find in the menu at the top of your website.", icon: <MenuIcon className="size-6" /> }}
        renderEdit={(item, ctx) => <EditForm key={item.id} item={item} ctx={ctx} />}
        renderCreate={(ctx) => <CreateForm ctx={ctx} />}
        createDescription="Choose the text and where it goes. You can fine-tune it on the next screen."
        createSubmitLabel="Add and continue"
      />
    </>
  );
}
