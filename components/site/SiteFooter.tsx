import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail, MapPin, Phone } from "lucide-react";
import { SocialIcon, SOCIAL_LABELS } from "@/components/site/SocialIcon";
import { MediaImage } from "@/components/ui/MediaImage";
import { isExternalHref } from "@/lib/site-links";
import type { NavLink, SiteData } from "@/lib/data";

/** The current year, cached for a day so the footer can still be prerendered. */
async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}

export async function SiteFooter({ site, nav }: { site: SiteData; nav: NavLink[] }) {
  const year = await currentYear();
  const links = nav.filter((n) => !n.isButton);
  const button = nav.find((n) => n.isButton);
  return (
    <footer className="bg-primary pb-28 pt-16 text-on-primary lg:pb-10">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          {site.logo ? (
            <span className="relative block h-10 w-44">
              <MediaImage media={site.logo} alt={site.siteName} sizes="180px" className="!object-contain object-left [filter:brightness(0)_invert(1)]" />
            </span>
          ) : (
            <p className="font-heading text-[1.7rem] tracking-[0.14em]">{site.logoText || site.siteName}</p>
          )}
          {site.footerText && <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-on-primary/75">{site.footerText}</p>}
          {button && (
            <Link href={button.href} className="btn btn-light mt-7">
              {button.label}
            </Link>
          )}
        </div>
        <nav aria-label="Footer">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-primary/60">Explore</p>
          <ul className="mt-4 space-y-2.5">
            {links.map((l) => (
              <li key={l.id}>
                <Link href={l.href} {...(l.newTab || isExternalHref(l.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="link-underline text-[0.95rem] text-on-primary/90">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-primary/60">Get in touch</p>
          <ul className="mt-4 space-y-3 text-[0.95rem] text-on-primary/90">
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 opacity-70" aria-hidden />
              <a href={`mailto:${site.email}`} className="link-underline break-all">{site.email}</a>
            </li>
            {site.phone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 opacity-70" aria-hidden />
                <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`} className="link-underline">{site.phone}</a>
              </li>
            )}
            {site.location && (
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 opacity-70" aria-hidden />
                <span>{site.location}</span>
              </li>
            )}
          </ul>
          {site.socials.length > 0 && (
            <ul className="mt-6 flex gap-3">
              {site.socials.map((s) => (
                <li key={s.platform + s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={SOCIAL_LABELS[s.platform] ?? s.platform}
                    className="grid size-10 place-items-center rounded-full border border-on-primary/25 transition hover:border-on-primary hover:bg-on-primary/10"
                  >
                    <SocialIcon platform={s.platform} className="size-[1.1rem]" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="mx-auto mt-14 flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-on-primary/15 px-5 pt-6 text-[0.82rem] text-on-primary/60 sm:px-8">
        <p>© {year} {site.copyrightName || site.chefName}. All rights reserved.</p>
      </div>
    </footer>
  );
}
