import { NextResponse } from "next/server";
import { openAccessKey, readSecret, todaySA } from "@/lib/paid/access-key";
import { buildPracticeFeed, decodeClients } from "@/lib/paid/practice-feeds";

export const dynamic = "force-dynamic";

// The feed URL is a bearer credential: keep it out of caches, search and referrers.
const HEADERS = { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "private, max-age=3600", "Referrer-Policy": "no-referrer" };

function text(status: number, body: string) {
  return new NextResponse(body, { status, headers: { ...HEADERS, "Content-Type": "text/plain; charset=utf-8" } });
}

/** GET /api/feeds/{key} (or {key}.ics): a firm's subscribed deadline calendar. */
export async function GET(_req: Request, ctx: { params: Promise<{ key: string }> }) {
  const { key: raw } = await ctx.params;
  let key = raw;
  try {
    key = decodeURIComponent(raw);
  } catch {
    return text(403, "This calendar link is not valid.");
  }
  key = key.replace(/\.ics$/i, "");
  const today = todaySA();
  const res = openAccessKey(key, readSecret(process.env as Record<string, string | undefined>), "feeds", today);
  if (!res.ok) {
    if (res.reason === "expired") return text(410, "This Sikatrix calendar subscription has ended. Contact Sikatrix to renew it.");
    if (res.reason === "no-secret") return text(503, "Calendar feeds are not available right now.");
    return text(403, "This calendar link is not valid.");
  }
  let clients;
  try {
    clients = decodeClients(res.claims.c ?? "");
  } catch {
    return text(403, "This calendar link is not valid.");
  }
  if (clients.length !== res.claims.n) return text(403, "This calendar link is not valid.");
  const ics = buildPracticeFeed(res.claims.f, clients, today);
  return new NextResponse(ics, {
    status: 200,
    headers: { ...HEADERS, "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="sikatrix-deadlines.ics"' },
  });
}
