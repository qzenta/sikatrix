import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GridFiller from "../components/shared/GridFiller";
import LegalLayout from "../components/shared/LegalLayout";
import TaxShareChart from "../components/tools/TaxShareChart";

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
