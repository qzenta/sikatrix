import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { renderToStaticMarkup } from "react-dom/server";
import { middleware } from "../middleware";
import { resetCertsCache } from "../lib/workspace/access-jwt";
import type { WorkspaceClient, WorkspaceEngagement } from "../lib/workspace/data";

// ---------- gate: every workspace route, every host ----------
const TEAM = "sikatrix-test.cloudflareaccess.com";
const AUD = "views-aud";
const KID = "views-kid";
const ROUTES = [
  "/workspace", "/workspace/clients", "/workspace/clients/abc-123", "/workspace/onboarding",
  "/workspace/engagements", "/workspace/deadlines", "/workspace/missing-info", "/api/workspace/anything",
];
const HOSTS = ["staff.sikatrix.com", "sikatrix-git-feat-workspace-b4-views.vercel.app", "sikatrix.vercel.app", "www.sikatrix.com"];

const b64u = (b: ArrayBuffer | string) => {
  const bytes = typeof b === "string" ? new TextEncoder().encode(b) : new Uint8Array(b);
  let s = "";
  for (const c of bytes) s += String.fromCharCode(c);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const alg = { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" } as const;
let pair: CryptoKeyPair;
let jwks: { keys: JsonWebKey[] };

async function token() {
  const h = b64u(JSON.stringify({ alg: "RS256", kid: KID }));
  const p = b64u(JSON.stringify({ iss: `https://${TEAM}`, aud: [AUD], exp: Math.floor(Date.now() / 1000) + 600, email: "daniel@sikatrix.com" }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64u(sig)}`;
}
const req = (p: string, host: string, t?: string) =>
  new NextRequest(`https://${host}${p}`, { headers: t ? { host, "cf-access-jwt-assertion": t } : { host } });

beforeAll(async () => {
  pair = (await crypto.subtle.generateKey(alg, true, ["sign", "verify"])) as CryptoKeyPair;
  jwks = { keys: [{ ...((await crypto.subtle.exportKey("jwk", pair.publicKey)) as JsonWebKey), kid: KID } as JsonWebKey] };
});
beforeEach(() => {
  resetCertsCache();
  process.env.CF_ACCESS_TEAM_DOMAIN = TEAM;
  process.env.CF_ACCESS_AUD = AUD;
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(jwks), { status: 200 })));
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.CF_ACCESS_TEAM_DOMAIN;
  delete process.env.CF_ACCESS_AUD;
});

describe("B1 gate covers every B4 route", () => {
  it("refuses every route on every host (incl. *.vercel.app) without a token, with no-store", async () => {
    for (const host of HOSTS) {
      for (const route of ROUTES) {
        const res = await middleware(req(route, host));
        expect(res.status, `${host}${route}`).toBe(403);
        expect(res.headers.get("cache-control"), `${host}${route}`).toContain("no-store");
        expect(res.headers.get("cache-control")).toContain("private");
        expect(res.headers.get("x-robots-tag")).toContain("noindex");
      }
    }
  });

  it("refuses a token signed with the wrong key on the client detail route and vercel.app", async () => {
    const other = (await crypto.subtle.generateKey(alg, true, ["sign", "verify"])) as CryptoKeyPair;
    const h = b64u(JSON.stringify({ alg: "RS256", kid: KID }));
    const p = b64u(JSON.stringify({ iss: `https://${TEAM}`, aud: [AUD], exp: Math.floor(Date.now() / 1000) + 600 }));
    const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", other.privateKey, new TextEncoder().encode(`${h}.${p}`));
    const res = await middleware(req("/workspace/clients/abc-123", HOSTS[1], `${h}.${p}.${b64u(sig)}`));
    expect(res.status).toBe(403);
  });

  it("a valid staff token still fails every route on non-staff hosts", async () => {
    const t = await token();
    for (const host of HOSTS.filter((h) => h !== "staff.sikatrix.com")) {
      for (const route of ROUTES) {
        expect((await middleware(req(route, host, t))).status, `${host}${route}`).toBe(403);
      }
    }
  });

  it("a valid token passes every route and the response is private, no-store", async () => {
    const t = await token();
    for (const route of ROUTES) {
      const res = await middleware(req(route, "staff.sikatrix.com", t));
      expect(res.status, route).toBe(200);
      expect(res.headers.get("cache-control"), route).toBe("private, no-store, no-cache, must-revalidate, max-age=0");
      expect(res.headers.get("x-robots-tag")).toContain("noindex");
    }
  });
});

// ---------- structure rules for the pages ----------
const walk = (d: string): string[] =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(d, e.name)] : []
  );
const wsFiles = walk("app/workspace");
const pages = wsFiles.filter((f) => /page\.tsx$/.test(f));

describe("workspace page structure", () => {
  it("has all eight pages", () => {
    const rel = pages.map((p) => path.relative("app/workspace", p).replace(/\\/g, "/")).sort();
    expect(rel).toEqual([
      "access-keys/page.tsx", "clients/[id]/page.tsx", "clients/page.tsx", "deadlines/page.tsx", "engagements/page.tsx",
      "missing-info/page.tsx", "onboarding/page.tsx", "page.tsx",
    ]);
  });
  it("every page is force-dynamic and noindex", () => {
    for (const f of pages) {
      const s = fs.readFileSync(f, "utf8");
      expect(s, f).toContain('export const dynamic = "force-dynamic"');
      expect(s, f).toMatch(/index: false/);
    }
  });
  it("no client components, browser storage, fetch, logging or direct Notion access in app/workspace", () => {
    for (const f of wsFiles) {
      const s = fs.readFileSync(f, "utf8");
      expect(s, f).not.toMatch(/["']use client["']/);
      expect(s, f).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|cookies\(|unstable_cache|import \{[^}]*\bcache\b[^}]*\} from ["']react["']|\bcache\(/);
      expect(s, f).not.toMatch(/\bfetch\(|console\./);
      expect(s, f).not.toMatch(/workspace\/notion|workspace\/data|@notionhq|NOTION/);
      expect(s, f).not.toMatch(/method:\s*["'](POST|PUT|PATCH|DELETE)/);
    }
  });
  it("pages read data only through lib/workspace/load", () => {
    for (const f of pages) {
      const imports = [...fs.readFileSync(f, "utf8").matchAll(/from ["']@\/lib\/workspace\/([a-z-]+)["']/g)].map((m) => m[1]);
      for (const i of imports) expect(["load", "rules"], `${f} imports ${i}`).toContain(i);
    }
  });
  it("loader reads only through data.ts and does not cache", () => {
    const s = fs.readFileSync("lib/workspace/load.ts", "utf8");
    expect(s).toMatch(/from "\.\/data"/);
    expect(s).not.toMatch(/workspace\/notion|\.\/notion|unstable_cache|new Map|console\./);
  });
  it("only app/workspace and lib/workspace reference the data layer; nothing in components or middleware", () => {
    for (const f of [...walk("components"), "middleware.ts", ...walk("app").filter((x) => !x.replace(/\\/g, "/").startsWith("app/workspace/"))]) {
      expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/lib\/workspace\/(data|load|rules|notion)/);
    }
  });
});

// ---------- render with synthetic data (load mocked) ----------
const c = (o: Partial<WorkspaceClient>): WorkspaceClient => ({
  id: "cid-1", name: "Render Test (Pty) Ltd", entityType: "Pty Ltd", status: "Active", onboardingStage: "Enquiry", fye: "February",
  services: ["AFS", "Payroll"], platform: null, industry: null, onboardingDate: "2026-01-02", welcomeSent: true,
  engagementSent: false, clientReminders: false, shareCertIssued: false, regNo: null, contactName: null, email: null,
  phone: null, vatRegistered: true, engagementIds: ["eid-1"], ...o,
});
const e: WorkspaceEngagement = {
  id: "eid-1", taskName: "AFS 2026", clientIds: ["cid-1"], status: "In Progress", serviceType: "AFS",
  periodCovered: "FY Feb 2026", dateCompleted: null, invoiceStatus: "Unpaid",
};
const state = vi.hoisted(() => ({ value: null as unknown }));
vi.mock("@/lib/workspace/load", () => ({ loadWorkspace: async () => state.value }));

async function html(modPath: string, props: Record<string, unknown> = {}) {
  const mod = await import(modPath);
  return renderToStaticMarkup(await mod.default(props));
}
const ok = (truncated = false) => ({ ok: true, clients: [c({}), c({ id: "cid-2", name: "Other Co", status: "Prospect", onboardingStage: null, vatRegistered: false })], engagements: [e], truncated, today: "2026-12-14" });

describe("rendered views (synthetic data)", () => {
  it("renders all six tabs and the detail page without money figures", async () => {
    state.value = ok();
    const pages: [string, Record<string, unknown>][] = [
      ["../app/workspace/page", {}],
      ["../app/workspace/clients/page", { searchParams: Promise.resolve({}) }],
      ["../app/workspace/onboarding/page", {}],
      ["../app/workspace/engagements/page", {}],
      ["../app/workspace/deadlines/page", {}],
      ["../app/workspace/missing-info/page", { searchParams: Promise.resolve({}) }],
      ["../app/workspace/clients/[id]/page", { params: Promise.resolve({ id: "cid-1" }) }],
    ];
    for (const [p, props] of pages) {
      const out = await html(p, props);
      for (const label of ["Summary", "Clients", "Onboarding", "Engagements", "Deadlines", "Missing info"]) expect(out, `${p} ${label}`).toContain(label);
      expect(out, p).not.toMatch(/\bR\s?\d|ZAR|Fee|Hours/);
      expect(out, p).not.toContain("Showing the first 500 rows");
    }
  });

  it("shows the truncated notice on every view when the data layer reports truncation", async () => {
    state.value = ok(true);
    for (const [p, props] of [["../app/workspace/page", {}], ["../app/workspace/deadlines/page", {}], ["../app/workspace/clients/[id]/page", { params: Promise.resolve({ id: "cid-1" }) }]] as [string, Record<string, unknown>][]) {
      expect(await html(p, props), p).toContain("Showing the first 500 rows");
    }
  });

  it("shows a neutral unavailable message (no detail) when loading fails", async () => {
    state.value = { ok: false };
    const out = await html("../app/workspace/page");
    expect(out).toContain("Workspace data is unavailable");
  });

  it("summary shows a 'Status not set' count and the not-set filter lists those clients", async () => {
    state.value = { ...ok(), clients: [c({ id: "u1", name: "Unset Co", status: null }), c({ id: "cid-2", name: "Other Co", status: "Prospect", onboardingStage: null, vatRegistered: false })] };
    const summary = await html("../app/workspace/page");
    expect(summary).toContain("Status not set");
    expect(summary).toContain("/workspace/clients?filter=not-set");
    const listed = await html("../app/workspace/clients/page", { searchParams: Promise.resolve({ filter: "not-set" }) });
    expect(listed).toContain("Unset Co");
    expect(listed).toContain(">Not set<");
    expect(listed).not.toContain("Other Co");
  });

  it("deadlines view lists VAT clients with the standard note and no VAT dates", async () => {
    state.value = ok();
    const out = await html("../app/workspace/deadlines/page");
    expect(out).toContain("VAT category not recorded; dates not calculated");
    expect(out).toContain("Render Test (Pty) Ltd");
  });

  it("detail page shows only that client's data and engagements; unknown id shows not found", async () => {
    state.value = ok();
    const out = await html("../app/workspace/clients/[id]/page", { params: Promise.resolve({ id: "cid-1" }) });
    expect(out).toContain("AFS 2026");
    expect(out).toContain("Unpaid");
    expect(out).not.toContain("Other Co");
    const none = await html("../app/workspace/clients/[id]/page", { params: Promise.resolve({ id: "../../etc/passwd" }) });
    expect(none).toContain("Client not found");
  });

  it("escapes hostile text from data", async () => {
    state.value = { ...ok(), clients: [c({ name: '<script>alert(1)</script>' })] };
    const out = await html("../app/workspace/clients/page", { searchParams: Promise.resolve({}) });
    expect(out).not.toContain("<script>alert(1)");
    expect(out).toContain("&lt;script&gt;");
  });
});
