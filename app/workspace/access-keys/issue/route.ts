import { NextResponse } from "next/server";
import { readSecret } from "@/lib/paid/access-key";
import { issueFromForm, issueResultHtml } from "@/lib/paid/issue";
import { gateWorkspaceRequest, WORKSPACE_HEADERS } from "@/lib/workspace/access-jwt";

export const dynamic = "force-dynamic";

function forbidden() {
  return new NextResponse("Forbidden", { status: 403, headers: { ...WORKSPACE_HEADERS, "Content-Type": "text/plain; charset=utf-8" } });
}

/**
 * Staff form target. The middleware gate covers /workspace, and this handler checks the
 * same Cloudflare Access identity itself, plus a same-origin check against forged form posts.
 */
export async function POST(req: Request) {
  const host = req.headers.get("host");
  const gate = await gateWorkspaceRequest(req.headers.get("cf-access-jwt-assertion"), host, process.env as Record<string, string | undefined>);
  if (!gate.ok) return forbidden();
  const origin = req.headers.get("origin");
  let originHost: string | null = null;
  try {
    originHost = origin ? new URL(origin).host : null;
  } catch {
    originHost = null;
  }
  if (!originHost || originHost !== host) return forbidden();

  const form = await req.formData();
  const fields: Record<string, string> = {};
  for (const name of ["product", "firm", "exp", "tier", "clients"]) fields[name] = String(form.get(name) ?? "").slice(0, 20000);
  const result = issueFromForm(fields, readSecret(process.env as Record<string, string | undefined>));
  return new NextResponse(issueResultHtml(result), {
    status: result.ok ? 200 : 400,
    headers: { ...WORKSPACE_HEADERS, "Content-Type": "text/html; charset=utf-8", "Referrer-Policy": "no-referrer" },
  });
}
