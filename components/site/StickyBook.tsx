"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";

/** Phones only: a "Book the Chef" button (and WhatsApp, if a number is set) pinned to the bottom of the screen. */
export function StickyBook({ label, href, whatsapp }: { label: string; href: string; whatsapp: string | null }) {
  const pathname = usePathname();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (pathname === "/contact") return null;
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-2.5 border-t border-border bg-background/92 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 lg:hidden ${shown ? "translate-y-0" : "translate-y-full"}`}
      aria-hidden={!shown}
    >
      <Link href={href} tabIndex={shown ? 0 : -1} className="btn btn-primary flex-1">
        {label}
      </Link>
      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={shown ? 0 : -1}
          aria-label="Chat on WhatsApp"
          className="grid size-[2.9rem] shrink-0 place-items-center rounded-full bg-[#25D366] text-white shadow-md"
        >
          <MessageCircle className="size-6" />
        </a>
      )}
    </div>
  );
}
