import { NextResponse } from "next/server";
import { openAccessKey, readSecret } from "@/lib/paid/access-key";

export const dynamic = "force-dynamic";

/**
 * POST { key } -> { ok, firm, exp } for a bulk VAT201 access key.
 * Only the key is sent; VAT figures stay in the browser. The key is never logged or echoed.
 */
export async function POST(req: Request) {
  let key = "";
  try {
    const body = (await req.json()) as { key?: unknown };
    key = typeof body.key === "string" ? body.key.slice(0, 9000) : "";
  } catch {
    // fall through to invalid
  }
  const res = openAccessKey(key, readSecret(process.env as Record<string, string | undefined>), "bulk-vat201");
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" };
  if (!res.ok) {
    const message =
      res.reason === "expired" ? "This access key has ended. Contact Sikatrix to renew it."
      : res.reason === "no-secret" ? "Access keys cannot be checked right now. Please try again later."
      : "This access key is not valid.";
    return NextResponse.json({ ok: false, message }, { status: res.reason === "no-secret" ? 503 : 200, headers });
  }
  return NextResponse.json({ ok: true, firm: res.claims.f, exp: res.claims.exp }, { headers });
}
