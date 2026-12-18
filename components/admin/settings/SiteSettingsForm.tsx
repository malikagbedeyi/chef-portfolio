"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FormProvider, type FieldErrors } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import {
  AnnouncementPanel,
  ContactPanel,
  FooterPanel,
  IdentityPanel,
  SeoPanel,
  SocialPanel,
  type InitialMedia,
} from "@/components/admin/settings/SettingsPanels";
import { siteSettingsSchema, type SiteSettingsInput } from "@/lib/validators/site";
import { useActionForm } from "@/lib/use-action-form";
import { saveSiteSettings } from "@/server/actions/site";

const TABS = [
  { value: "identity", label: "Identity", fields: ["siteName", "chefName", "chefTitle", "tagline", "shortBio", "logoText", "logoId", "faviconId", "chefPortraitId"] },
  { value: "contact", label: "Contact", fields: ["email", "phone", "whatsapp", "location", "address", "mapUrl", "responseTimeText"] },
  { value: "social", label: "Social", fields: ["socials"] },
  { value: "seo", label: "SEO & sharing", fields: ["seoTitle", "seoDescription", "ogImageId"] },
  { value: "announcement", label: "Announcement bar", fields: ["announcementEnabled", "announcementText", "announcementLink"] },
  { value: "footer", label: "Footer", fields: ["footerText", "copyrightName"] },
] as const;
type TabValue = (typeof TABS)[number]["value"];

function tabsWithErrors(errors: FieldErrors): Set<TabValue> {
  const out = new Set<TabValue>();
  for (const t of TABS) if ((t.fields as readonly string[]).some((f) => f in errors)) out.add(t.value);
  return out;
}

export function SiteSettingsForm({ defaultValues, media }: { defaultValues: SiteSettingsInput; media: InitialMedia }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabValue>("identity");
  const [leaveTo, setLeaveTo] = useState<string | null>(null);

  const { form, submit, saving } = useActionForm({
    schema: siteSettingsSchema,
    defaultValues,
    action: saveSiteSettings,
    onSuccess: (_res, values) => {
      // Show the tidied-up values (for example the WhatsApp number as digits) and refresh the dashboard's own header.
      form.reset(values);
      router.refresh();
    },
  });

  const { isDirty, errors } = form.formState;
  const errorTabs = useMemo(() => tabsWithErrors(errors), [errors]);

  // After a failed save, jump to the first tab that has a problem.
  async function onSubmit(e: React.BaseSyntheticEvent) {
    await submit(e);
    const failing = tabsWithErrors(form.formState.errors);
    const first = TABS.find((t) => failing.has(t.value));
    if (first && !failing.has(tab)) setTab(first.value);
  }

  // Warn before closing or reloading the page with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  // Warn before following a link inside the dashboard (sidebar, "View website"...) with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      e.preventDefault();
      e.stopPropagation();
      setLeaveTo(url.pathname + url.search + url.hash);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [isDirty]);

  const tabItems: TabItem[] = TABS.map((t) => ({
    value: t.value,
    label: t.label,
    icon: errorTabs.has(t.value) ? <span role="img" aria-label="Needs attention" className="size-2 rounded-full bg-red-600" /> : undefined,
  }));

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate>
        <Tabs tabs={tabItems} value={tab} onChange={(v) => setTab(v as TabValue)} label="Site settings" />
        <div className="pt-7">
          {/* All panels stay mounted so nothing is lost when you switch tabs. */}
          <div role="tabpanel" id="panel-identity" aria-labelledby="tab-identity" hidden={tab !== "identity"}><IdentityPanel media={media} /></div>
          <div role="tabpanel" id="panel-contact" aria-labelledby="tab-contact" hidden={tab !== "contact"}><ContactPanel /></div>
          <div role="tabpanel" id="panel-social" aria-labelledby="tab-social" hidden={tab !== "social"}><SocialPanel /></div>
          <div role="tabpanel" id="panel-seo" aria-labelledby="tab-seo" hidden={tab !== "seo"}><SeoPanel initialOg={media.ogImage} /></div>
          <div role="tabpanel" id="panel-announcement" aria-labelledby="tab-announcement" hidden={tab !== "announcement"}><AnnouncementPanel /></div>
          <div role="tabpanel" id="panel-footer" aria-labelledby="tab-footer" hidden={tab !== "footer"}><FooterPanel /></div>
        </div>

        <div className="sticky bottom-0 z-20 -mx-4 mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
          <p role="status" className="text-[0.88rem] text-muted">
            {isDirty ? <span className="font-semibold text-amber-700">You have unsaved changes</span> : "All your changes are saved."}
            {errorTabs.size > 0 && <span className="ml-2 font-semibold text-red-700">Some tabs need your attention.</span>}
          </p>
          <div className="flex items-center gap-2">
            {isDirty && (
              <Button variant="ghost" onClick={() => form.reset()} disabled={saving}>
                Undo changes
              </Button>
            )}
            <Button type="submit" loading={saving} disabled={!isDirty}>
              Save changes
            </Button>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={!!leaveTo}
        onClose={() => setLeaveTo(null)}
        onConfirm={() => {
          const to = leaveTo;
          form.reset();
          setLeaveTo(null);
          if (to) router.push(to);
        }}
        title="Leave without saving?"
        message="You have changes that are not saved yet. If you leave now, they will be lost."
        confirmLabel="Yes, leave"
        cancelLabel="Stay here"
        danger={false}
      />
    </FormProvider>
  );
}
