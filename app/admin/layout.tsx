import type { Metadata, Viewport } from "next";
import { Suspense, type CSSProperties } from "react";
import { Toaster } from "sonner";
import { fontVariableClasses } from "@/lib/fonts";
import { ADMIN_THEME, themeVars } from "@/lib/theme";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Dashboard" },
  robots: { index: false, follow: false },
};
// The dashboard always shows live data, so it is allowed to wait for it.
export const instant = false;
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#2F4A3A" };

/** The dashboard has its own fixed, friendly look, independent of the website's theme. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariableClasses} data-animations="on">
      <body style={themeVars(ADMIN_THEME) as CSSProperties} className="min-h-dvh bg-background text-text">
        <Suspense fallback={<div className="grid min-h-dvh place-items-center text-sm text-muted">Loading…</div>}>{children}</Suspense>
        <Toaster position="top-center" richColors closeButton toastOptions={{ style: { fontFamily: "var(--font-body)" } }} />
      </body>
    </html>
  );
}
