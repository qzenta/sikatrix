import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { openAccessKey } from "../lib/paid/access-key";

const SECRET = "mint-test-secret-that-is-long-enough-123456";
const VITE_NODE = path.resolve("node_modules/vite-node/vite-node.mjs");
const SCRIPT = path.resolve("scripts/mint-access-key.ts");
const dir = mkdtempSync(path.join(tmpdir(), "mint-"));
const csv = path.join(dir, "clients.csv");
writeFileSync(csv, "C001,pty,2,B,efiling,yes,no,2015-03-14\nC002,individual,2,none,efiling,no,yes,\n");

function run(args: string[], secret: string | null = SECRET) {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.SIKATRIX_ACCESS_KEY_SECRET;
  if (secret !== null) env.SIKATRIX_ACCESS_KEY_SECRET = secret;
  return spawnSync(process.execPath, [VITE_NODE, "-c", "vitest.config.ts", SCRIPT, "--", ...args], { env, encoding: "utf8" });
}

function walk(d: string): string[] {
  return readdirSync(d).flatMap((n) => {
    const p = path.join(d, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// Each case starts a real vite-node process, which takes several seconds.
describe("dev-only mint script", { timeout: 120_000 }, () => {
  it("is never imported by site code", () => {
    for (const root of ["app", "components", "lib"]) {
      for (const f of walk(root).filter((p) => /\.(ts|tsx|mjs|js)$/.test(p))) {
        expect(readFileSync(f, "utf8"), f).not.toMatch(/from\s+["'][^"']*scripts\/|import\(\s*["'][^"']*scripts\/|require\(\s*["'][^"']*scripts\//);
      }
    }
  });

  it("seals a feed key that opens for feeds only, and prints just the key and the URL", () => {
    const r = run(["--product", "feeds", "--firm", "Test Practice", "--exp", "2099-12-31", "--tier", "25", "--clients", csv, "--base", "https://example.vercel.app/"]);
    expect(r.status).toBe(0);
    const lines = r.stdout.trim().split(/\r?\n/);
    expect(lines).toHaveLength(2);
    expect(lines[1]).toBe(`https://example.vercel.app/api/feeds/${lines[0]}.ics`);
    expect(r.stdout).not.toContain(SECRET);
    expect(r.stderr).not.toContain(SECRET);
    const open = openAccessKey(lines[0], SECRET, "feeds");
    expect(open.ok && open.claims.f).toBe("Test Practice");
    expect(open.ok && open.claims.n).toBe(2);
    expect(openAccessKey(lines[0], SECRET, "bulk-vat201").ok).toBe(false);
  });

  it("seals a bulk key that opens for bulk-vat201 only", () => {
    const r = run(["--product", "bulk-vat201", "--firm", "Test Bookkeepers", "--exp", "2099-12-31"]);
    expect(r.status).toBe(0);
    const lines = r.stdout.trim().split(/\r?\n/);
    expect(lines).toHaveLength(1);
    expect(openAccessKey(lines[0], SECRET, "bulk-vat201").ok).toBe(true);
    expect(openAccessKey(lines[0], SECRET, "feeds").ok).toBe(false);
  });

  it("--expired seals a key that is already ended", () => {
    const r = run(["--product", "feeds", "--firm", "Old Firm", "--tier", "25", "--clients", csv, "--expired"]);
    expect(r.status).toBe(0);
    expect(openAccessKey(r.stdout.trim().split(/\r?\n/)[0], SECRET, "feeds")).toEqual({ ok: false, reason: "expired" });
  });

  it("refuses to run without a long enough secret, and never echoes one", () => {
    const args = ["--product", "bulk-vat201", "--firm", "A", "--exp", "2099-12-31"];
    for (const secret of [null, "", "too-short-secret"]) {
      const r = run(args, secret);
      expect(r.status).toBe(1);
      expect(r.stdout).toBe("");
      expect(r.stderr).toContain("SIKATRIX_ACCESS_KEY_SECRET");
      if (secret) expect(r.stderr).not.toContain(secret);
    }
  });

  it("rejects bad arguments without output", () => {
    for (const args of [
      ["--product", "other", "--firm", "A", "--exp", "2099-12-31"],
      ["--product", "feeds", "--firm", "A", "--exp", "2099-12-31"],
      ["--product", "bulk-vat201", "--firm", "<x>", "--exp", "2099-12-31"],
      ["--product", "bulk-vat201", "--firm", "A", "--exp", "2000-01-01"],
    ]) {
      const r = run(args);
      expect(r.status).toBe(1);
      expect(r.stdout).toBe("");
    }
  });
});
