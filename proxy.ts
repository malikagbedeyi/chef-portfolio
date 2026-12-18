import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions, signSession, verifySession } from "@/lib/session";

/**
 * Guards /admin/**. This is only the first gate: every server action and admin route handler
 * also calls requireAdmin(), so the proxy alone is never what protects the data.
 * It also keeps a signed-in session "sliding": the cookie is renewed once a day while someone is active.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  const isLogin = pathname === "/admin/login";

  if (!session && !isLogin) {
    const url = new URL("/admin/login", request.url);
    if (pathname !== "/admin") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (session && isLogin) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (session?.iat && Date.now() / 1000 - session.iat > 24 * 60 * 60) {
    const fresh = await signSession({ uid: session.uid, email: session.email, role: session.role });
    res.cookies.set(SESSION_COOKIE, fresh, sessionCookieOptions);
  }
  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
