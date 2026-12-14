import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { getAllPosts, getPostBySlug } from "../lib/blog";
import { SERVICES } from "../lib/site";
import sitemap from "../app/sitemap";

const SLUG = "dtic-business-visa-waiver-factual-findings-report";

describe("DTIC article update", () => {
  const post = getPostBySlug(SLUG);

  it("exists as the original article, updated in place", () => {
    expect(post).not.toBeNull();
    expect(post!.slug).toBe(SLUG);
    expect(post!.publishDate).toBe("2026-08-24");
    expect(post!.updatedDate).toBe("2026-12-13");
  });

  it("covers the required subject areas", () => {
    const content = post!.content.toLowerCase();
    for (const term of [
      "capital",
      "waiver",
      "factual finding",
      "representation letter",
      "renewal",
      "documentation",
      "compliance",
      "disclaimer",
      "sikatrix",
    ]) {
      expect(content, term).toContain(term);
    }
  });

  it("contains no em or en dashes in the copy", () => {
    expect(post!.content).not.toMatch(/[\u2014\u2013]/);
  });

  it("links to authoritative sources and valid internal routes", () => {
    const content = post!.content;
    expect(content).toContain("https://www.dha.gov.za/");
    expect(content).toContain("https://www.thedtic.gov.za/");
    expect(content).toContain("https://vrs.thedtic.gov.za/");
    expect(content).toContain("https://www.gov.za/");

    const internal = [...content.matchAll(/\]\((\/[^)]+)\)/g)].map((m) => m[1]);
    expect(internal.length).toBeGreaterThan(0);

    const serviceSlugs = new Set(SERVICES.map((s) => s.slug));
    const postSlugs = new Set(getAllPosts().map((p) => p.slug));

    for (const href of internal) {
      const [, kind, slug] = href.split("/");
      if (kind === "services") {
        expect(serviceSlugs.has(slug), href).toBe(true);
      } else if (kind === "resources") {
        expect(postSlugs.has(slug), href).toBe(true);
      } else {
        throw new Error(`unexpected internal link: ${href}`);
      }
    }
  });

  it("is included in the sitemap", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`https://www.sikatrix.com/resources/${SLUG}`);
  });

  it("the post template emits Article schema", () => {
    const route = fs.readFileSync(
      path.join(process.cwd(), "app", "(site)", "resources", "[slug]", "page.tsx"),
      "utf8"
    );
    expect(route).toContain('"@type": "Article"');
    expect(route).toContain("dateModified");
  });
});
