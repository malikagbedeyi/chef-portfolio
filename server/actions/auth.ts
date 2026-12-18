"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession, getClientIp, hashPassword, verifyPassword } from "@/lib/auth";
import { checkLoginLock, recordLoginAttempt } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit";
import type { ActionResult } from "@/lib/action-result";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password.").max(200),
  next: z.string().optional(),
});

// Compared against when the email is unknown so the response time doesn't reveal which emails exist.
let dummyHash: string | null = null;

export async function loginAction(raw: z.input<typeof loginSchema>): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { ok: false, message: "Please check your details.", fieldErrors };
  }
  const { email, password, next } = parsed.data;
  const ip = await getClientIp();

  const lock = await checkLoginLock(email, ip);
  if (lock.locked) {
    return { ok: false, message: `Too many wrong tries. For your safety, sign-in is paused. Please try again in ${lock.minutes} minute${lock.minutes === 1 ? "" : "s"}.` };
  }

  const user = await prisma.adminUser.findUnique({ where: { email } });
  dummyHash ??= await hashPassword("not-a-real-password");
  const valid = await verifyPassword(password, user?.passwordHash ?? dummyHash);

  if (!user || !valid) {
    await recordLoginAttempt(email, ip, false);
    const after = await checkLoginLock(email, ip);
    if (after.locked) {
      return { ok: false, message: `Too many wrong tries. Sign-in is paused for ${after.minutes} minutes.` };
    }
    return { ok: false, message: "That email or password isn't right. Please try again." };
  }

  await recordLoginAttempt(email, ip, true);
  await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession({ id: user.id, email: user.email, role: user.role });
  await logAudit({ userId: user.id, action: "login", entity: "AdminUser", entityId: user.id, summary: `${user.name} signed in` });
  redirect(next && /^\/admin(\/|$)/.test(next) && !next.startsWith("//") ? next : "/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}
