import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { fontVariableClasses } from "@/lib/fonts";
import { themeCss } from "@/lib/theme";
import { getNav, getSite, getTheme } from "@/lib/data";
import { absoluteUrl, siteUrl } from "@/lib/seo";
import { AnimationsProvider } from "@/components/site/motion";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { StickyBook } from "@/components/site/StickyBook";
import "../globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const icon = site?.favicon ? (site.favicon.kind === "IMAGE" ? site.favicon.url : null) : null;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: site?.seoTitle ?? "Private Chef", template: "%s" },
    description: site?.seoDescription,
    applicationName: site?.siteName,
    ...(icon ? { icons: { icon: absoluteUrl(icon), apple: absoluteUrl(icon) } } : {}),
    openGraph: { type: "website", siteName: site?.siteName },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme();
  return { width: "device-width", initialScale: 1, themeColor: theme.background };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [site, theme, nav] = await Promise.all([getSite(), getTheme(), getNav()]);
  const button = nav.find((n) => n.isButton);
  const announce = site?.announcementEnabled && site.announcementText ? { text: site.announcementText, link: site.announcementLink } : null;

  return (
    <html
      lang="en"
      className={`${fontVariableClasses} h-full`}
      data-scroll-behavior="smooth"
      data-animations={theme.animations ? "on" : "off"}
      data-button-style={theme.buttonStyle}
      style={{ "--announce-h": announce ? "2.5rem" : "0px" } as CSSProperties}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
      </head>
      <body className="flex min-h-full flex-col">
        <AnimationsProvider enabled={theme.animations}>
          <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-theme-sm focus:bg-surface focus:px-4 focus:py-2 focus:shadow-lg">
            Skip to content
          </a>
          {site && (
            <SiteHeader
              siteName={site.siteName}
              logoText={site.logoText}
              logo={site.logo}
              nav={nav}
              announcement={announce}
              contact={{ phone: site.phone, email: site.email, location: site.location }}
            />
          )}
          <main id="content" className="flex-1">
            {children}
          </main>
          {site && <SiteFooter site={site} nav={nav} />}
          <StickyBook label={button?.label ?? "Book the Chef"} href={button?.href ?? "/contact"} whatsapp={site?.whatsapp ?? null} />
        </AnimationsProvider>
      </body>
    </html>
  );
}
