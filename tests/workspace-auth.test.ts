import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";
import { resetCertsCache, isWorkspacePath } from "../lib/workspace/access-jwt";
import nextConfig from "../next.config";
import robots from "../app/robots";

const TEAM = "sikatrix-test.cloudflareaccess.com";
const AUD = "test-aud-tag-123";
const KID = "test-kid-1";

const b64u = (b: ArrayBuffer | string) => {
  const bytes = typeof b === "string" ? new TextEncoder().encode(b) : new Uint8Array(b);
  let s = "";
  for (const c of bytes) s += String.fromCharCode(c);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const alg = { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" } as const;
let good: CryptoKeyPair;
let other: CryptoKeyPair;
let jwks: { keys: (JsonWebKey & { kid?: string })[] };

async function sign(pair: CryptoKeyPair, claims: Record<string, unknown>) {
  const h = b64u(JSON.stringify({ alg: "RS256", kid: KID, typ: "JWT" }));
  const p = b64u(JSON.stringify(claims));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64u(sig)}`;
}
const validClaims = () => ({
  iss: `https://${TEAM}`,
  aud: [AUD],
  exp: Math.floor(Date.now() / 1000) + 600,
  iat: Math.floor(Date.now() / 1000),
  email: "daniel@sikatrix.com",
});

function req(path: string, host: string, token?: string) {
  const headers: Record<string, string> = { host };
  if (token) headers["cf-access-jwt-assertion"] = token;
  return new NextRequest(`https://${host}${path}`, { headers });
}

beforeAll(async () => {
  good = (await crypto.subtle.generateKey(alg, true, ["sign", "verify"])) as CryptoKeyPair;
  other = (await crypto.subtle.generateKey(alg, true, ["sign", "verify"])) as CryptoKeyPair;
  const pub = (await crypto.subtle.exportKey("jwk", good.publicKey)) as JsonWebKey;
  jwks = { keys: [{ ...pub, kid: KID }] };
});

beforeEach(() => {
  resetCertsCache();
  process.env.CF_ACCESS_TEAM_DOMAIN = TEAM;
  process.env.CF_ACCESS_AUD = AUD;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      expect(String(url)).toBe(`https://${TEAM}/cdn-cgi/access/certs`);
      return new Response(JSON.stringify(jwks), { status: 200 });
    })
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.CF_ACCESS_TEAM_DOMAIN;
  delete process.env.CF_ACCESS_AUD;
});

describe("workspace path matching", () => {
  it("matches workspace and api/workspace, case-insensitively, with odd slashes", () => {
    for (const p of ["/workspace", "/workspace/", "/workspace/a/b", "/api/workspace", "/api/workspace/x", "/Workspace", "//workspace", "/API/Workspace/x"]) {
      expect(isWorkspacePath(p), p).toBe(true);
    }
    for (const p of ["/", "/workspaces", "/workspace-info", "/services", "/api/contact"]) {
      expect(isWorkspacePath(p), p).toBe(false);
    }
  });
});

describe("workspace middleware (Cloudflare Access JWT)", () => {
  it("403 when the token is missing", async () => {
    const res = await middleware(req("/workspace", "staff.sikatrix.com"));
    expect(res.status).toBe(403);
  });

  it("403 on a bad signature", async () => {
    const token = await sign(other, validClaims());
    const res = await middleware(req("/workspace", "staff.sikatrix.com", token));
    expect(res.status).toBe(403);
  });

  it("403 on the wrong audience", async () => {
    const token = await sign(good, { ...validClaims(), aud: ["some-other-app"] });
    const res = await middleware(req("/workspace", "staff.sikatrix.com", token));
    expect(res.status).toBe(403);
  });

  it("403 on the wrong issuer, an expired token, and alg none", async () => {
    expect((await middleware(req("/workspace", "staff.sikatrix.com", await sign(good, { ...validClaims(), iss: "https://evil.cloudflareaccess.com" })))).status).toBe(403);
    expect((await middleware(req("/workspace", "staff.sikatrix.com", await sign(good, { ...validClaims(), exp: Math.floor(Date.now() / 1000) - 3600 })))).status).toBe(403);
    const none = `${b64u(JSON.stringify({ alg: "none" }))}.${b64u(JSON.stringify(validClaims()))}.x`;
    expect((await middleware(req("/workspace", "staff.sikatrix.com", none))).status).toBe(403);
  });

  it("403 (fail closed) when env config is missing, even with a valid token", async () => {
    const token = await sign(good, validClaims());
    delete process.env.CF_ACCESS_AUD;
    expect((await middleware(req("/workspace", "staff.sikatrix.com", token))).status).toBe(403);
  });

  it("403 (fail closed) when the certs endpoint is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("no", { status: 500 })));
    const token = await sign(good, validClaims());
    expect((await middleware(req("/workspace", "staff.sikatrix.com", token))).status).toBe(403);
  });

  it("passes a valid token for /workspace and /api/workspace, with noindex and no-store", async () => {
    const token = await sign(good, validClaims());
    for (const path of ["/workspace", "/workspace/sub", "/api/workspace/ping"]) {
      const res = await middleware(req(path, "staff.sikatrix.com", token));
      expect(res.status, path).toBe(200);
      expect(res.headers.get("x-robots-tag")).toContain("noindex");
      expect(res.headers.get("cache-control")).toContain("no-store");
    }
  });

  it("allows only the named staff emails", async () => {
    for (const email of ["daniel@sikatrix.com", "bernice@sikatrix.com", "Daniel@Sikatrix.com"]) {
      const token = await sign(good, { ...validClaims(), email });
      expect((await middleware(req("/workspace", "staff.sikatrix.com", token))).status, email).toBe(200);
    }
    for (const email of ["staff@example.com", "daniel@example.com", "", undefined]) {
      const token = await sign(good, { ...validClaims(), email });
      expect((await middleware(req("/workspace", "staff.sikatrix.com", token))).status, String(email)).toBe(403);
    }
  });

  it("denies the workspace on every non-staff host even with a valid staff token", async () => {
    const token = await sign(good, validClaims());
    for (const host of ["sikatrix-git-feat.vercel.app", "sikatrix.vercel.app", "www.sikatrix.com", "sikatrix.com", "evil.example"]) {
      for (const path of ["/workspace", "/workspace/clients", "/api/workspace/x"]) {
        const res = await middleware(req(path, host, token));
        expect(res.status, `${host}${path}`).toBe(403);
        expect(res.headers.get("cache-control")).toContain("no-store");
        expect(res.headers.get("x-robots-tag")).toContain("noindex");
      }
    }
  });

  it("denial responses are also noindex and no-store", async () => {
    const res = await middleware(req("/workspace", "staff.sikatrix.com"));
    expect(res.headers.get("x-robots-tag")).toContain("noindex");
    expect(res.headers.get("cache-control")).toContain("no-store");
  });

  it("*.vercel.app and www hosts are still blocked without a token", async () => {
    for (const host of ["sikatrix-git-feat-workspace.vercel.app", "sikatrix.vercel.app", "www.sikatrix.com", "sikatrix.com"]) {
      for (const path of ["/workspace", "/api/workspace/x"]) {
        const res = await middleware(req(path, host));
        expect(res.status, `${host}${path}`).toBe(403);
      }
    }
  });

  it("does not affect the public site", async () => {
    const res = await middleware(req("/pricing", "www.sikatrix.com"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-robots-tag")).toBeNull();
  });
});

describe("workspace noindex configuration", () => {
  it("robots.txt disallows /workspace", () => {
    const rules = robots().rules as { userAgent?: string | string[]; disallow?: string | string[] }[];
    const star = rules.find((r) => r.userAgent === "*");
    const disallow = Array.isArray(star?.disallow) ? star.disallow : [star?.disallow];
    expect(disallow).toContain("/workspace");
    expect(disallow).toContain("/api/");
    const gpt = rules.find((r) => r.userAgent === "GPTBot");
    expect(gpt?.disallow).toBe("/");
  });

  it("next.config sets noindex and no-store headers for workspace routes", async () => {
    const entries = (await nextConfig.headers!()) as { source: string; headers: { key: string; value: string }[] }[];
    for (const source of ["/workspace", "/workspace/:path*", "/api/workspace/:path*"]) {
      const e = entries.find((x) => x.source === source);
      expect(e, source).toBeTruthy();
      expect(e!.headers.find((h) => h.key === "X-Robots-Tag")!.value).toContain("noindex");
      expect(e!.headers.find((h) => h.key === "Cache-Control")!.value).toContain("no-store");
    }
  });
});

describe("Notion boundary", () => {
  it("B1 code does not read the Notion workspace token", async () => {
    const fs = await import("node:fs");
    for (const f of ["middleware.ts", "lib/workspace/access-jwt.ts", "app/workspace/page.tsx"]) {
      const src = fs.readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/NOTION/);
    }
  });
});
