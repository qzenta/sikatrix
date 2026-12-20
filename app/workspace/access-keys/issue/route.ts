import { NextResponse } from "next/server";
import { readSecret } from "@/lib/paid/access-key";
import { issueFromForm, issueResultHtml } from "@/lib/paid/issue";

export const dynamic = "force-dynamic";

/** Staff form target. The /workspace middleware gate (Cloudflare Access) covers this path. */
export async function POST(req: Request) {
  const form = await req.formData();
  const fields: Record<string, string> = {};
  for (const name of ["product", "firm", "exp", "tier", "clients"]) fields[name] = String(form.get(name) ?? "").slice(0, 20000);
  const result = issueFromForm(fields, readSecret(process.env as Record<string, string | undefined>));
  return new NextResponse(issueResultHtml(result), {
    status: result.ok ? 200 : 400,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}
