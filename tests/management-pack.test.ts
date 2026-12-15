import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ManagementPack from "../components/home/ManagementPack";

const html = renderToStaticMarkup(createElement(ManagementPack));
const pageSource = fs.readFileSync(path.resolve(__dirname, "../app/(site)/page.tsx"), "utf8");

describe("Example management pack", () => {
  it("renders the example with its disclaimer and key figure", () => {
    expect(html).toContain("Illustrative example with made-up figures");
    expect(html).toContain("R153 000");
    expect(html).toContain("Your month on one page");
  });

  it("is the short version", () => {
    expect(html).not.toContain("Top expenses");
    expect(html).not.toContain("Of which over 60 days");
    expect(html).toContain("R153 000");
    expect(html).toContain("R535 000");
  });

  it("contains no em dash", () => {
    expect(html).not.toContain("—");
  });

  it("is rendered on the home page with the consultation label", () => {
    expect(pageSource).toContain("ManagementPack");
    expect(pageSource).toContain("Book a free consultation");
  });
});
