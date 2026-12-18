import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, site] = await Promise.all([searchParams, prisma.siteSettings.findUnique({ where: { id: "default" }, select: { siteName: true } })]);
  return (
    <main className="grid min-h-dvh place-items-center bg-[radial-gradient(60rem_40rem_at_20%_-10%,var(--color-primary-soft),transparent),radial-gradient(50rem_30rem_at_100%_100%,var(--color-accent-soft),transparent)] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">Dashboard</p>
          <h1 className="mt-2 font-heading text-4xl">{site?.siteName ?? "Welcome back"}</h1>
          <p className="mt-2 text-sm text-muted">Sign in to change your website.</p>
        </div>
        <div className="rounded-[1.25rem] border border-border bg-surface p-7 shadow-[0_30px_80px_-30px_rgba(40,30,10,0.3)]">
          <LoginForm next={next} />
        </div>
      </div>
    </main>
  );
}
