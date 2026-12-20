import { NextResponse } from "next/server";
import { readSecret, verifyAccessKey } from "@/lib/paid/access-key";

export const dynamic = "force-dynamic";

/**
 * POST { key } -> { ok, firm, exp } for a bulk VAT201 access key.
 * Only the key is sent; VAT figures stay in the browser.
 */
export async function POST(req: Request) {
  let key = "";
  try {
    const body = (await req.json()) as { key?: unknown };
    key = typeof body.key === "string" ? body.key.slice(0, 2000) : "";
  } catch {
    // fall through to invalid
  }
  const res = verifyAccessKey(key, readSecret(process.env as Record<string, string | undefined>));
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (!res.ok || res.claims.p !== "bulk-vat201") {
    const reason = res.ok ? "wrong-product" : res.reason;
    const message =
      reason === "expired" ? "This access key has ended. Contact Sikatrix to renew it."
      : reason === "no-secret" ? "Access keys cannot be checked right now. Please try again later."
      : "This access key is not valid.";
    return NextResponse.json({ ok: false, message }, { status: reason === "no-secret" ? 503 : 200, headers });
  }
  return NextResponse.json({ ok: true, firm: res.claims.f, exp: res.claims.exp }, { headers });
}
