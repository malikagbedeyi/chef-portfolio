import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, sessionCookieOptions, signSession, verifySession, type SessionPayload } from "@/lib/session";

const BCRYPT_COST = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Thrown when someone is not signed in (or not allowed). Server actions turn it into a friendly message. */
export class AuthError extends Error {
  constructor(message = "Please sign in again to continue.") {
    super(message);
    this.name = "AuthError";
  }
}

export type AdminContext = { id: string; email: string; name: string; role: "OWNER" | "EDITOR" };

export async function createSession(user: { id: string; email: string; role: "OWNER" | "EDITOR" }) {
  const token = await signSession({ uid: user.id, email: user.email, role: user.role });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The signed-in admin for this request, checked against the database (so removed users lose access at once). */
export const getAdmin = cache(async (): Promise<AdminContext | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session: SessionPayload | null = await verifySession(token);
  if (!session) return null;
  const user = await prisma.adminUser.findUnique({
    where: { id: session.uid },
    select: { id: true, email: true, name: true, role: true },
  });
  return user;
});

/** Use at the top of EVERY server action and admin route handler. */
export async function requireAdmin(): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) throw new AuthError();
  return admin;
}

export async function requireOwner(): Promise<AdminContext> {
  const admin = await requireAdmin();
  if (admin.role !== "OWNER") throw new AuthError("Only the site owner can do this.");
  return admin;
}

/** For admin pages (server components): redirect to the login screen when signed out. */
export async function requirePageAdmin(): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return h.get("x-real-ip") ?? "unknown";
}

/** CSRF defence for route handlers: the request must come from this site. */
export function assertSameOrigin(req: Request): void {
  const origin = req.headers.get("origin");
  if (!origin) return; // same-origin GETs and some browsers omit it; cookies are SameSite=Lax anyway
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new AuthError("This request was blocked.");
  }
  if (host && originHost !== host) throw new AuthError("This request was blocked.");
}
