import { NextResponse } from "next/server";
import { readSecret, todaySA, verifyAccessKey } from "@/lib/paid/access-key";
import { buildPracticeFeed, decodeClients } from "@/lib/paid/practice-feeds";

export const dynamic = "force-dynamic";

const HEADERS = { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "private, max-age=3600" };

function text(status: number, body: string) {
  return new NextResponse(body, { status, headers: { ...HEADERS, "Content-Type": "text/plain; charset=utf-8" } });
}

/** GET /api/feeds/{key} (or {key}.ics): a firm's subscribed deadline calendar. */
export async function GET(_req: Request, ctx: { params: Promise<{ key: string }> }) {
  const { key: raw } = await ctx.params;
  const key = decodeURIComponent(raw).replace(/\.ics$/i, "");
  const today = todaySA();
  const res = verifyAccessKey(key, readSecret(process.env as Record<string, string | undefined>), today);
  if (!res.ok) {
    if (res.reason === "expired") return text(410, "This Sikatrix calendar subscription has ended. Contact Sikatrix to renew it.");
    if (res.reason === "no-secret") return text(503, "Calendar feeds are not available right now.");
    return text(403, "This calendar link is not valid.");
  }
  if (res.claims.p !== "feeds") return text(403, "This calendar link is not valid.");
  let clients;
  try {
    clients = decodeClients(res.claims.c ?? "");
  } catch {
    return text(403, "This calendar link is not valid.");
  }
  const ics = buildPracticeFeed(res.claims.f, clients, today);
  return new NextResponse(ics, {
    status: 200,
    headers: { ...HEADERS, "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="sikatrix-deadlines.ics"' },
  });
}
