import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/token";

/** First gate for the admin area. Every page and action checks the session again. */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = Boolean(await verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value));
  if (pathname === "/admin/login") return signedIn ? NextResponse.redirect(new URL("/admin", request.url)) : NextResponse.next();
  if (signedIn) return NextResponse.next();
  const login = new URL("/admin/login", request.url);
  login.searchParams.set("redirect", pathname);
  return NextResponse.redirect(login);
}

export const config = { matcher: ["/admin/:path*"] };
