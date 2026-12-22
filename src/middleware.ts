import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/token";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow login page and public assets
  if (pathname === "/admin/login") {
    if (await verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value)) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Intercept all administrative paths
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const isValid = Boolean(
      await verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value)
    );

    if (!isValid) {
      if (pathname.startsWith("/api/admin")) {
        return NextResponse.json(
          { error: "Authentication required for administrative operations." },
          { status: 401 }
        );
      }

      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
