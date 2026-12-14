import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isDeadWordPressPath } from "@/lib/wp-dead-paths";
import { gateWorkspaceRequest, isWorkspacePath, WORKSPACE_HEADERS } from "@/lib/workspace/access-jwt";

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get("host") ?? "";

  // Staff-only workspace: deny by default on EVERY host (including *.vercel.app).
  // Runs before the apex redirect and every other rule.
  if (isWorkspacePath(pathname)) {
    const result = await gateWorkspaceRequest(
      request.headers.get("cf-access-jwt-assertion"),
      host,
      process.env as Record<string, string | undefined>
    );
    if (!result.ok) {
      return new NextResponse("Forbidden", {
        status: 403,
        headers: { ...WORKSPACE_HEADERS, "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    const res = NextResponse.next();
    for (const [k, v] of Object.entries(WORKSPACE_HEADERS)) res.headers.set(k, v);
    return res;
  }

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
