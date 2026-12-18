"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import { useFocusTrap } from "@/components/ui/overlay";
import { useMotionAllowed } from "@/components/site/motion";
import { isExternalHref } from "@/lib/site-links";
import type { NavLink } from "@/lib/data";
import type { MediaView } from "@/lib/media";
import { cn } from "@/lib/cn";

type Props = {
  siteName: string;
  logoText: string | null;
  logo: MediaView | null;
  nav: NavLink[];
  announcement: { text: string; link: string | null } | null;
  contact: { phone: string | null; email: string; location: string | null };
};

/* "Closed the announcement bar" is remembered per visitor in localStorage (wrapped in try/catch). */
const listeners = new Set<() => void>();
const dismissKey = (text: string) => `announce-dismissed:${text.slice(0, 80)}`;
function readDismissed(text: string): boolean {
  try {
    return localStorage.getItem(dismissKey(text)) === "1";
  } catch {
    return false;
  }
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function SiteHeader({ siteName, logoText, logo, nav, announcement, contact }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const motionAllowed = useMotionAllowed();

  const dismissed = useSyncExternalStore(
    subscribe,
    () => (announcement ? readDismissed(announcement.text) : true),
    () => false,
  );
  const showBar = !!announcement && !dismissed;

  useEffect(() => {
    document.documentElement.style.setProperty("--announce-h", showBar ? "2.5rem" : "0px");
  }, [showBar]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating (adjusting state while rendering, not in an effect).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  useFocusTrap(open, menuRef);

  function closeBar() {
    if (!announcement) return;
    try {
      localStorage.setItem(dismissKey(announcement.text), "1");
    } catch {
      /* private mode: just hide for this visit */
    }
    listeners.forEach((l) => l());
  }

  const links = nav.filter((n) => !n.isButton);
  const button = nav.find((n) => n.isButton);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  const Logo = (
    <Link href="/" aria-label={`${siteName} — home`} className="flex items-center">
      {logo ? (
        <span className="relative block h-9 w-36 sm:h-10 sm:w-44">
          <MediaImage media={logo} sizes="180px" alt={siteName} className="logo-img !object-contain object-left" priority />
        </span>
      ) : (
        <span className="font-heading text-[1.35rem] font-medium tracking-[0.14em] sm:text-[1.5rem]">{logoText || siteName}</span>
      )}
    </Link>
  );

  return (
    <div className="site-header fixed inset-x-0 top-0 z-40" data-scrolled={scrolled} data-open={open}>
      {showBar && announcement && (
        <div className="announce bg-primary text-on-primary">
          <div className="relative mx-auto flex h-10 max-w-7xl items-center justify-center px-10 text-[0.82rem] font-medium">
            {announcement.link ? (
              <Link href={announcement.link} className="inline-flex items-center gap-1.5 text-center hover:underline">
                {announcement.text} <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
              </Link>
            ) : (
              <span className="text-center">{announcement.text}</span>
            )}
            <button type="button" onClick={closeBar} aria-label="Close this message" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 opacity-80 hover:bg-white/15 hover:opacity-100">
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}
      <div className="bar">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          {Logo}
          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {links.map((l) => (
              <Link
                key={l.id}
                href={l.href}
                {...(l.newTab || isExternalHref(l.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                aria-current={isActive(l.href) ? "page" : undefined}
                className="link-underline relative py-1 text-[0.92rem] font-semibold tracking-wide"
              >
                {l.label}
                {isActive(l.href) && <span className="absolute inset-x-0 -bottom-0.5 h-px bg-accent" />}
              </Link>
            ))}
            {button && (
              <Link
                href={button.href}
                {...(button.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="btn btn-primary btn-sm"
              >
                {button.label}
              </Link>
            )}
          </nav>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" className="-mr-2 grid size-11 place-items-center rounded-full lg:hidden">
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 -z-10 flex flex-col overflow-y-auto bg-background pb-8 pt-[5.5rem] text-text lg:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center gap-1 px-7">
              {links.map((l, i) => (
                <motion.div key={l.id} initial={{ opacity: 0, y: motionAllowed ? 24 : 0 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: motionAllowed ? 0.06 + i * 0.05 : 0, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                  <Link
                    href={l.href}
                    {...(l.newTab || isExternalHref(l.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(l.href) ? "page" : undefined}
                    className={cn("block border-b border-border py-3.5 font-heading text-[2rem] leading-tight", isActive(l.href) && "text-accent")}
                  >
                    {l.label}
                  </Link>
                </motion.div>
              ))}
              {button && (
                <motion.div initial={{ opacity: 0, y: motionAllowed ? 24 : 0 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: motionAllowed ? 0.1 + links.length * 0.05 : 0, duration: 0.5 }} className="pt-7">
                  <Link href={button.href} onClick={() => setOpen(false)} className="btn btn-primary btn-lg w-full">
                    {button.label}
                  </Link>
                </motion.div>
              )}
            </nav>
            <div className="mt-8 px-7 text-sm text-muted">
              {contact.location && <p>{contact.location}</p>}
              {contact.phone && (
                <p>
                  <a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`} className="hover:text-text">{contact.phone}</a>
                </p>
              )}
              <p>
                <a href={`mailto:${contact.email}`} className="hover:text-text">{contact.email}</a>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
