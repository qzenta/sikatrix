import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GridFiller from "../components/shared/GridFiller";
import LegalLayout from "../components/shared/LegalLayout";
import TaxShareChart from "../components/tools/TaxShareChart";
import GoogleReviews from "../components/home/GoogleReviews";
import NotFoundContent from "@/components/shared/NotFoundContent";
import HowItWorks from "../components/home/HowItWorks";
import ServicesGrid from "../components/home/ServicesGrid";
import { GOOGLE_REVIEWS } from "../lib/google-reviews";

const root = path.resolve(__dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");

const filler = (count: number, tabletCount?: number) =>
  renderToStaticMarkup(createElement(GridFiller, { count, tabletCount, title: "t", text: "x", label: "Go", href: "/contact" }));

describe("sections waiting to slide in", () => {
  it("are never invisible, so a fast scroll can't meet a blank section", () => {
    const rule = read("app/globals.css").match(/\[data-reveal="pending"\] \{([^}]*)\}/)?.[1];
    expect(rule).toContain("opacity: 1");
  });
});

describe("grid filler", () => {
  it("takes exactly the cells left over in a 3-column grid", () => {
    expect(filler(6)).toBe("");
    expect(filler(7)).toContain("lg:col-span-2");
    expect(filler(8)).toContain("hidden lg:flex");
    expect(filler(8, 7)).toContain("hidden sm:flex");
    expect(filler(9)).toContain("lg:hidden");
  });
});

describe("legal pages", () => {
  it("get a contents list built from their own headings", () => {
    const html = renderToStaticMarkup(
      createElement(LegalLayout, { current: "/terms", children: [createElement("h2", { key: "a" }, "1. Acceptance of Terms"), createElement("p", { key: "b" }, "Text")] })
    );
    expect(html).toContain('href="#1-acceptance-of-terms"');
    expect(html).toContain('<h2 id="1-acceptance-of-terms">1. Acceptance of Terms</h2>');
    expect(html).not.toContain('href="/terms"');
    expect(html).toContain('href="/popia"');
  });

  it.each(["terms", "privacy-policy", "popia", "cookie-policy", "extensions/privacy"])("%s uses the shared layout", (page) => {
    expect(read(`app/(site)/${page}/page.tsx`)).toContain(`<LegalLayout current="/${page}">`);
  });
});

describe("income tax share chart", () => {
  it("matches the 2026/27 tables worked out by hand", () => {
    const html = renderToStaticMarkup(createElement(TaxShareChart));
    // R25,000 a month: 44,118 + 26% of (300,000 - 245,101) less the 17,820 rebate, over 300,000
    expect(html).toContain("R25,000");
    expect(html).toContain("13.5%");
    // R90,000 a month: 259,783 + 41% of (1,080,000 - 887,001) less the rebate, over 1,080,000
    expect(html).toContain("29.7%");
  });
});

describe("phone layout", () => {
  const services = renderToStaticMarkup(createElement<{ limit?: number }>(ServicesGrid, { limit: 4 }));
  const steps = renderToStaticMarkup(createElement(HowItWorks));
  const reviews = renderToStaticMarkup(createElement(GoogleReviews));

  it("puts a drawing beside every service, and always shows its link", () => {
    expect(services.match(/viewBox="0 0 88 112"/g)).toHaveLength(4);
    expect(services.match(/Learn more/g)).toHaveLength(4);
    expect(services).not.toContain("opacity-0");
  });

  it("puts each step number beside its text, joined by a line", () => {
    expect(steps).not.toContain("mx-auto lg:mx-0");
    expect(steps.match(/step-ring/g)).toHaveLength(4);
    expect(steps.match(/sm:hidden/g)).toHaveLength(3);
  });

  it("stacks short reviews in pairs, so no card is half empty", () => {
    const short = GOOGLE_REVIEWS.filter((r) => r.text.length < 110).length;
    const columns = GOOGLE_REVIEWS.length - short + Math.ceil(short / 2);
    // The strip is drawn twice so that it can loop
    expect(reviews.match(/w-72 flex-shrink-0 flex-col/g)).toHaveLength(columns * 2);
    expect(reviews.match(/<figure/g)).toHaveLength(GOOGLE_REVIEWS.length * 2);
  });

  it("leaves no plain white or near-white section around the cards", () => {
    for (const page of ["page", "services/[slug]/page", "industries/[slug]/page", "locations/[slug]/page", "tools/page", "faq/page"]) {
      expect(read(`app/(site)/${page}.tsx`)).not.toMatch(/<section[^>]*bg-(white|neutral-50|neutral-100)/);
    }
  });

  it("gives the not-found page links to go on with, not a blank screen", () => {
    const html = renderToStaticMarkup(createElement(NotFoundContent));
    for (const href of ["/services", "/pricing", "/contact"]) expect(html).toContain(`href="${href}"`);
    expect(html).toContain("bg-brand-tint");
  });
});
