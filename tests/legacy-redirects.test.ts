import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../next.config";
import sitemap from "../app/sitemap";
import robots from "../app/robots";
import { SITE, SERVICES, LOCATIONS, INDUSTRIES } from "../lib/site";
import { getAllPosts, TOPIC_CLUSTERS } from "../lib/blog";
import {
  isDeadWordPressPath,
  WP_DEAD_PREFIXES,
  WP_DEAD_EXACT,
} from "../lib/wp-dead-paths";

type RedirectRule = {
  source: string;
  destination: string;
  statusCode?: number;
  has?: Array<{ type: string; key?: string; value?: string }>;
};

async function getRedirects(): Promise<RedirectRule[]> {
  return (await nextConfig.redirects!()) as RedirectRule[];
}

const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
const isParametric = (value: string) => /[:*+]/.test(value);

const CANONICAL_ORIGIN = "https://www.sikatrix.com";

function canonicalOriginOf(value: string): string | null {
  const match = value.match(/https?:\/\/[^\s"'`}]+/);
  if (!match) return null;
  try {
    return new URL(match[0]).origin;
  } catch {
    return null;
  }
}

const usesSiteUrlToken = (value: string) => value.includes("${SITE.url}");

function buildValidRoutes(): Set<string> {
  const routes = new Set<string>([
    "/",
    "/about",
    "/contact",
    "/faq",
    "/pricing",
    "/privacy-policy",
    "/terms",
    "/cookie-policy",
    "/popia",
    "/extensions/privacy",
    "/services",
    "/industries",
    "/locations",
    "/resources",
    "/resources/podcast",
    "/tools",
    "/tools/tax-calculator",
    "/tools/vat-calculator",
    "/tools/vat201-checker",
    "/ai-visibility-audit",
    "/tools/provisional-tax-estimator",
    "/tools/sars-compliance-calendar",
    "/tools/client-deadline-calendar",
    "/tools/business-startup-checklist",
    "/tools/vat201-bulk-checker",
  ]);
  for (const s of SERVICES) routes.add(`/services/${s.slug}`);
  for (const l of LOCATIONS) routes.add(`/locations/${l.slug}`);
  for (const i of INDUSTRIES) routes.add(`/industries/${i.slug}`);
  for (const p of getAllPosts()) routes.add(`/resources/${p.slug}`);
  for (const slug of Object.keys(TOPIC_CLUSTERS)) {
    routes.add(`/resources/category/${slug}`);
  }
  return routes;
}

describe("legacy redirects", () => {
  it("returns HTTP 301 for every redirect rule", async () => {
    const redirects = await getRedirects();
    expect(redirects.length).toBeGreaterThan(0);
    for (const r of redirects) {
      expect(r.statusCode, `${r.source} should be a 301`).toBe(301);
    }
  });

  it("has unique source patterns", async () => {
    const redirects = await getRedirects();
    const sources = redirects.map((r) => r.source);
    expect(new Set(sources).size).toBe(sources.length);
  });

  it("only redirects to real, existing routes", async () => {
    const redirects = await getRedirects();
    const valid = buildValidRoutes();
    for (const r of redirects.filter((x) => !x.has && !isParametric(x.destination))) {
      expect(valid.has(norm(r.destination)), `${r.source} -> ${r.destination}`).toBe(true);
    }
  });

  it("canonicalises trailing slashes in a single final 301", async () => {
    expect(nextConfig.skipTrailingSlashRedirect).toBe(true);
    const redirects = await getRedirects();
    const last = redirects[redirects.length - 1];
    expect(last.source).toBe("/:path+/");
    expect(last.destination).toBe("/:path+");
    expect(last.statusCode).toBe(301);
  });

  it("has no redirect chains or self-loops", async () => {
    const redirects = await getRedirects();
    const plain = redirects.filter((x) => !x.has && !isParametric(x.destination));
    const sources = new Set(plain.map((r) => norm(r.source)));
    for (const r of plain) {
      expect(norm(r.destination), `${r.source} redirects to itself`).not.toBe(norm(r.source));
      expect(
        sources.has(norm(r.destination)),
        `${r.source} -> ${r.destination} points at another redirect`
      ).toBe(false);
    }
  });

  it("does not shadow real page routes", async () => {
    const redirects = await getRedirects();
    const valid = buildValidRoutes();
    for (const r of redirects.filter((x) => !x.has)) {
      expect(valid.has(norm(r.source)), `${r.source} shadows a real route`).toBe(false);
    }
  });

  it("maps legacy WordPress content to the most relevant page", async () => {
    const redirects = await getRedirects();
    const queryRule = redirects.find(
      (r) => r.has?.[0]?.type === "query" && r.has?.[0]?.key === "p"
    );
    expect(queryRule?.destination).toBe("/resources");

    const terms = redirects.filter((r) => r.source.startsWith("/privacy-policy/terms-of-use"));
    expect(terms).toHaveLength(2);
    for (const rule of terms) {
      expect(rule.destination).toBe("/terms");
    }
  });
});

describe("sitemap", () => {
  it("contains only real, canonical www URLs and no obsolete legacy URLs", () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThan(0);
    const valid = buildValidRoutes();
    const obsolete = [/\/wp-/, /\.html$/, /\.php$/, /\.txt$/, /^https?:\/\/[^/]+\/category\//];
    for (const entry of entries) {
      const onSite = entry.url === SITE.url || entry.url.startsWith(SITE.url + "/");
      expect(onSite, `non-canonical sitemap URL: ${entry.url}`).toBe(true);
      const routePath = entry.url.slice(SITE.url.length) || "/";
      expect(valid.has(norm(routePath)), `sitemap lists unknown route: ${entry.url}`).toBe(true);
      for (const re of obsolete) {
        expect(re.test(entry.url), `obsolete URL in sitemap: ${entry.url}`).toBe(false);
      }
    }
  });

  it("includes the key canonical pages", () => {
    const urls = new Set(sitemap().map((e) => e.url));
    for (const p of ["", "/about", "/services", "/locations", "/pricing", "/faq"]) {
      expect(urls.has(`${SITE.url}${p}`), `missing ${p || "/"}`).toBe(true);
    }
  });
});

describe("canonical URLs", () => {
  it("uses the https www host for every declared canonical", () => {
    const root = process.cwd();
    const appDir = path.join(root, "app");
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(tsx|ts)$/.test(entry.name)) files.push(full);
      }
    };
    walk(appDir);

    let checked = 0;
    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      const re = /canonical:\s*([^\n]+)/g;
      let match: RegExpExecArray | null;
      while ((match = re.exec(text))) {
        checked++;
        const raw = match[1].trim();
        const where = `${path.relative(root, file)}: ${raw}`;
        const literalOrigin = canonicalOriginOf(raw);
        if (literalOrigin || usesSiteUrlToken(raw)) {
          if (literalOrigin) {
            expect(literalOrigin, where).toBe(CANONICAL_ORIGIN);
          }
          continue;
        }
        const ident = raw.match(/^([A-Za-z_$][\w$]*)/)?.[1];
        expect(ident, `cannot resolve canonical value: ${where}`).toBeTruthy();
        const defMatch = text.match(new RegExp(`const\\s+${ident}\\s*=\\s*[^\\n]+`, "m"));
        expect(defMatch, `missing canonical const for ${where}`).toBeTruthy();
        const defLine = defMatch![0];
        expect(
          canonicalOriginOf(defLine) === CANONICAL_ORIGIN || usesSiteUrlToken(defLine),
          `canonical const is not on the www host: ${where}`
        ).toBe(true);
      }
    }
    expect(checked).toBeGreaterThan(15);
  });
});

describe("WordPress dead paths", () => {
  it("classifies WordPress infrastructure as permanently gone", () => {
    for (const prefix of WP_DEAD_PREFIXES) {
      expect(isDeadWordPressPath(prefix)).toBe(true);
      expect(isDeadWordPressPath(`${prefix}/uploads/2020/01/image.jpg`)).toBe(true);
    }
    for (const exact of WP_DEAD_EXACT) {
      expect(isDeadWordPressPath(exact)).toBe(true);
    }
  });

  it("does not classify real routes as dead", () => {
    for (const p of [
      "/",
      "/about",
      "/services/tax-services",
      "/resources/registering-a-company-cipc-guide",
      "/wp-admin-not-really",
    ]) {
      expect(isDeadWordPressPath(p), p).toBe(false);
    }
  });
});

describe("robots.txt", () => {
  it("disallows legacy WordPress and query patterns and points at the sitemap", () => {
    const result = robots();
    const rules = result.rules as { userAgent?: string | string[]; disallow?: string | string[] }[];
    const star = rules.find((r) => r.userAgent === "*");
    const disallow = Array.isArray(star?.disallow) ? star.disallow : [star?.disallow];
    for (const p of [
      "/api/",
      "/wp-admin/",
      "/wp-content/",
      "/wp-includes/",
      "/wp-login.php",
      "/wp-register.php",
      "/xmlrpc.php",
      "/feed",
      "/?p=",
      "/?page_id=",
      "/?cat=",
      "/?tag=",
      "/?s=",
    ]) {
      expect(disallow, `robots should disallow ${p}`).toContain(p);
    }
    const gpt = rules.find((r) => r.userAgent === "GPTBot");
    expect(gpt?.disallow).toBe("/");
    expect(result.sitemap).toBe(`${SITE.url}/sitemap.xml`);
  });
});

describe("documentation", () => {
  it("documents a disposition for every legacy source and dead path", async () => {
    const docPath = path.join(process.cwd(), "docs", "seo", "legacy-url-dispositions.md");
    expect(fs.existsSync(docPath), `missing ${docPath}`).toBe(true);
    const doc = fs.readFileSync(docPath, "utf8");

    const redirects = await getRedirects();
    for (const r of redirects.filter((x) => !x.has)) {
      expect(doc.includes("`" + r.source + "`"), `undocumented redirect: ${r.source}`).toBe(true);
    }
    for (const p of [...WP_DEAD_PREFIXES, ...WP_DEAD_EXACT]) {
      expect(doc.includes("`" + p + "`"), `undocumented dead path: ${p}`).toBe(true);
    }
  });
});
