"use client";

import Link from "next/link";
import { useCallback, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, ExternalLink } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { SidePanel } from "@/components/ui/SidePanel";
import { PageHeader } from "@/components/admin/PageHeader";
import { PageSettingsCard } from "@/components/admin/pages/PageSettingsCard";
import { PreviewPane } from "@/components/admin/pages/PreviewPane";
import { SectionManager } from "@/components/admin/pages/SectionManager";
import type { PageRow, SectionRow } from "@/components/admin/pages/types";

const WIDE = "(min-width: 1280px)";

/** True on wide screens, where the preview sits beside the list. Rendering only one preview avoids loading the page twice. */
function useIsWide() {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(WIDE);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}

/** One page of the website: its settings, its sections and a live preview. */
export function PageEditor({ page, sections, path, siteHost }: { page: PageRow; sections: SectionRow[]; path: string; siteHost: string }) {
  const router = useRouter();
  const wide = useIsWide();
  const [previewKey, setPreviewKey] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);

  // After every successful save: refresh the lists here and reload the preview of the real page.
  const changed = useCallback(() => {
    router.refresh();
    setPreviewKey((k) => k + 1);
  }, [router]);

  return (
    <>
      <PageHeader
        eyebrow={
          <Link href="/admin/pages" className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> All pages
          </Link>
        }
        title={page.title}
        description={`Web address: ${path}. Change what the page says, which sections it has and in what order.`}
        actions={
          <>
            {!wide && (
              <Button variant="secondary" onClick={() => setPreviewOpen(true)}>
                <Eye className="size-4" /> Preview
              </Button>
            )}
            {page.isPublished && (
              <a href={path} target="_blank" rel="noopener" className={buttonClasses("secondary")}>
                View live page <ExternalLink className="size-3.5" aria-hidden />
              </a>
            )}
          </>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(26rem,40%)]">
        <div className="flex min-w-0 flex-col gap-8">
          <PageSettingsCard page={page} path={path} siteHost={siteHost} onSaved={changed} />
          <SectionManager pageSlug={page.slug} sections={sections} onChanged={changed} />
        </div>

        {wide && (
          <aside aria-label="Preview of this page" className="sticky top-20 h-[calc(100dvh-7rem)] min-h-[28rem]">
            <PreviewPane href={path} published={page.isPublished} reloadKey={previewKey} className="h-full" />
          </aside>
        )}
      </div>

      {!wide && (
        <SidePanel open={previewOpen} onClose={() => setPreviewOpen(false)} title="Preview" subtitle={`How “${page.title}” looks on your website right now`} width="xl">
          <PreviewPane href={path} published={page.isPublished} reloadKey={previewKey} className="h-[calc(100dvh-10.5rem)]" />
        </SidePanel>
      )}
    </>
  );
}
