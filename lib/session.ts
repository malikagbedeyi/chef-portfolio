/** Session token helpers (jose only, so it can run inside proxy.ts as well as on the server). */
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "chef_admin_session";
export const SESSION_DAYS = 7;
export const SESSION_MAX_AGE = SESSION_DAYS * 24 * 60 * 60;

export type SessionPayload = { uid: string; email: string; role: "OWNER" | "EDITOR"; iat?: number; exp?: number };

function secretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET is missing or too short. Set it in the environment before starting the site.");
    }
    return new TextEncoder().encode("dev-only-insecure-secret-change-me-please");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(p: Pick<SessionPayload, "uid" | "email" | "role">): Promise<string> {
  return new SignJWT({ email: p.email, role: p.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(p.uid)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.email !== "string") return null;
    const role = payload.role === "EDITOR" ? "EDITOR" : "OWNER";
    return { uid: payload.sub, email: payload.email, role, iat: payload.iat, exp: payload.exp };
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE,
};
