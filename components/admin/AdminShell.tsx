"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import * as Icons from "lucide-react";
import { ExternalLink, LogOut, Menu as MenuIcon, UserCog, X } from "lucide-react";
import { ADMIN_NAV } from "@/components/admin/nav";
import { Popover } from "@/components/ui/Popover";
import { logoutAction } from "@/server/actions/auth";
import { cn } from "@/lib/cn";

type Props = {
  user: { name: string; email: string; role: "OWNER" | "EDITOR" };
  siteName: string;
  badges: { inquiries: number };
  children: ReactNode;
};

function NavIcon({ name, className }: { name: string; className?: string }) {
  const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[name] ?? Icons.Circle;
  return <Icon className={className} aria-hidden />;
}

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarNav({ user, badges, onNavigate }: { user: Props["user"]; badges: Props["badges"]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-0.5 px-3 pb-6">
      {ADMIN_NAV.filter((i) => !i.ownerOnly || user.role === "OWNER").map((item) => {
        const active = isActive(pathname, item.href);
        const badge = item.badgeKey ? badges[item.badgeKey] : 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-theme px-3 py-2.5 text-[0.92rem] font-semibold transition-colors",
              active ? "bg-primary text-on-primary shadow-sm" : "text-text-soft hover:bg-primary-soft hover:text-primary",
            )}
          >
            <NavIcon name={item.icon} className="size-[1.15rem] shrink-0" />
            <span className="flex-1">{item.label}</span>
            {badge > 0 && (
              <span className={cn("grid min-w-5 place-items-center rounded-full px-1.5 text-xs font-bold", active ? "bg-white text-primary" : "bg-accent text-white")}>{badge}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ user, siteName, badges, children }: Props) {
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  // Close the mobile menu after navigating (adjusting state while rendering, not in an effect).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setDrawer(false);
  }

  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="admin-scroll sticky top-0 hidden h-dvh overflow-y-auto border-r border-border bg-surface lg:block">
        <Link href="/admin" className="block px-6 pb-5 pt-6">
          <span className="block font-heading text-[1.35rem] leading-none">{siteName}</span>
          <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.18em] text-accent">Dashboard</span>
        </Link>
        <SidebarNav user={user} badges={badges} />
      </aside>

      {/* Drawer (mobile) */}
      <AnimatePresence>
        {drawer && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div className="absolute inset-0 bg-[#14110c]/55" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} aria-hidden />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="admin-scroll absolute left-0 top-0 h-dvh w-[19rem] max-w-[86vw] overflow-y-auto bg-surface shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 pb-4 pt-5">
                <div>
                  <span className="block font-heading text-xl leading-none">{siteName}</span>
                  <span className="mt-1 block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-accent">Dashboard</span>
                </div>
                <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className="rounded-full p-2 text-muted hover:bg-border/60"><X className="size-5" /></button>
              </div>
              <SidebarNav user={user} badges={badges} onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur sm:px-8">
          <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="-ml-1 rounded-full p-2 hover:bg-border/60 lg:hidden"><MenuIcon className="size-6" /></button>
          <div className="flex-1" />
          <Link href="/" target="_blank" rel="noopener" className="btn btn-secondary btn-sm">
            View website <ExternalLink className="size-3.5" aria-hidden />
          </Link>
          <button
            ref={menuRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={menu}
            onClick={() => setMenu((o) => !o)}
            className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 transition hover:border-border-strong"
          >
            <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-bold text-on-primary">{initials || "?"}</span>
            <span className="hidden max-w-[10rem] truncate text-sm font-semibold sm:block">{user.name}</span>
          </button>
          <Popover open={menu} onClose={() => setMenu(false)} anchorRef={menuRef} matchWidth={false} align="end" minWidth={230} role="menu" className="p-1.5">
            <div className="border-b border-border px-3 pb-2.5 pt-1.5">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
              <p className="mt-1 text-[0.7rem] font-bold uppercase tracking-wider text-accent">{user.role === "OWNER" ? "Owner" : "Editor"}</p>
            </div>
            <Link href="/admin/account" onClick={() => setMenu(false)} role="menuitem" className="mt-1 flex items-center gap-2.5 rounded-theme-sm px-3 py-2 text-sm hover:bg-primary-soft">
              <UserCog className="size-4" aria-hidden /> My account
            </Link>
            <form action={logoutAction}>
              <button type="submit" role="menuitem" className="flex w-full items-center gap-2.5 rounded-theme-sm px-3 py-2 text-left text-sm hover:bg-primary-soft">
                <LogOut className="size-4" aria-hidden /> Log out
              </button>
            </form>
          </Popover>
        </header>
        <main id="main" className="mx-auto w-full max-w-[1280px] px-4 py-7 sm:px-8 sm:py-9">{children}</main>
      </div>
    </div>
  );
}
