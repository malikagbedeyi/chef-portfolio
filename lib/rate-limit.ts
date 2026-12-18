import "server-only";
import { prisma } from "@/lib/prisma";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;

export type LoginLock = { locked: false } | { locked: true; minutes: number };

/** 5 failed tries in 15 minutes (per email or per IP) locks the login for 15 minutes after the last try. */
export async function checkLoginLock(email: string, ip: string): Promise<LoginLock> {
  const since = new Date(Date.now() - WINDOW_MS);
  const fails = await prisma.loginAttempt.findMany({
    where: { success: false, createdAt: { gte: since }, OR: [{ email }, ...(ip !== "unknown" ? [{ ip }] : [])] },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, email: true, ip: true },
  });
  const byEmail = fails.filter((f) => f.email === email);
  const byIp = fails.filter((f) => f.ip === ip);
  const worst = byEmail.length >= MAX_FAILS ? byEmail : byIp.length >= MAX_FAILS ? byIp : null;
  if (!worst) return { locked: false };
  const until = worst[0]!.createdAt.getTime() + WINDOW_MS;
  const minutes = Math.max(1, Math.ceil((until - Date.now()) / 60000));
  return { locked: true, minutes };
}

export async function recordLoginAttempt(email: string, ip: string, success: boolean) {
  await prisma.loginAttempt.create({ data: { email, ip: ip === "unknown" ? null : ip, success } });
  if (success) {
    await prisma.loginAttempt.deleteMany({ where: { email, success: false } });
  }
  // keep the table small
  await prisma.loginAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });
}
