import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { ThemeEditor } from "@/components/admin/theme/ThemeEditor";
import { getDishes, getSite, getTestimonials, getTheme } from "@/lib/data";

export const metadata: Metadata = { title: "Theme & Colours" };

export default async function ThemePage() {
  const [theme, site, dishes, reviews] = await Promise.all([getTheme(), getSite(), getDishes(true, 1), getTestimonials()]);
  return (
    <>
      <PageHeader
        title="Theme & Colours"
        description="Choose the colours, lettering and feel of your whole website. Try things out on the preview — nothing changes on your live site until you press Save."
      />
      <ThemeEditor
        initial={theme}
        siteName={site?.logoText || site?.siteName || "Your name"}
        dish={dishes[0] ?? null}
        review={reviews[0] ?? null}
      />
    </>
  );
}
