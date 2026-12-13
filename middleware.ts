import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isDeadWordPressPath } from "@/lib/wp-dead-paths";

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get("host") ?? "";

  // Enforce www — redirect bare apex domain at app level as a safety net
  if (host === "sikatrix.com") {
    const url = `https://www.sikatrix.com${pathname}${search}`;
    return NextResponse.redirect(url, { status: 301 });
  }

  // Permanently removed WordPress infrastructure and endpoints
  if (isDeadWordPressPath(pathname)) {
    return new NextResponse(null, { status: 410 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/wp-admin/:path*",
    "/wp-content/:path*",
    "/wp-includes/:path*",
    "/wp-json/:path*",
    "/wp-login.php",
    "/wp-register.php",
    "/xmlrpc.php",
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
