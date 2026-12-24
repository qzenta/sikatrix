import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AuthorityLinks from "../components/shared/AuthorityLinks";
import HowItWorks from "../components/home/HowItWorks";
import ManagementPack from "../components/home/ManagementPack";
import TrustBar from "../components/home/TrustBar";
import GoogleReviews from "../components/home/GoogleReviews";
import { LOCATION_DETAILS } from "../lib/location-data";

const root = path.resolve(__dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");
const css = read("app/globals.css");

// Checked on 24 December 2026: each returned "Page not found", except gov.za's
// income-tax-act, which opens the Income Tax Act 21 of 1995 and not the 1962 Act.
const DEAD_LINKS = [
  "https://www.sars.gov.za/efilehome/",
  "https://www.sars.gov.za/legal-counsel/legislation/acts/",
  "https://www.sars.gov.za/businesses-and-employers/outstanding-penalties/",
  "https://www.sars.gov.za/businesses-and-employers/starting-a-business/register-as-taxpayer/",
  "https://www.sars.gov.za/individuals/tax-during-assessments/home-office-expenses/",
  "https://www.sars.gov.za/types-of-tax/value-added-tax/vat-registration/",
  "https://www.sars.gov.za/tax-rates/income-tax/corporate/",
  "https://www.sars.gov.za/businesses-and-employers/fringe-benefits/",
  "https://www.gov.za/documents/companies-act-71-2008",
  "https://www.gov.za/documents/income-tax-act)",
  "https://www.cipc.co.za/index.php/manage-your-business/annual-returns/",
];

describe("outbound links", () => {
  it("no article uses a link known to be dead", () => {
    const dir = path.join(root, "content/posts");
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
      const text = fs.readFileSync(path.join(dir, file), "utf8");
      for (const url of DEAD_LINKS) expect(text.includes(url), `${file}: ${url}`).toBe(false);
    }
  });

  it("pairs every group of outside links with a Sikatrix page", () => {
    const html = renderToStaticMarkup(createElement(AuthorityLinks));
    for (const href of ["/services/tax-services", "/services/company-secretarial", "/about", "/services/cloud-accounting"]) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(html.match(/target="_blank"/g)).toHaveLength(10);
    // SAIPA, IBASA, QuickBooks, Xero and Sage can see the referral; the rest cannot
    expect(html.match(/rel="noopener"/g)).toHaveLength(5);
    expect(html.match(/rel="noopener noreferrer"/g)).toHaveLength(5);
  });
});

describe("page structure", () => {
  it("links the podcast from Resources and the bulk checker from the VAT201 checker", () => {
    expect(read("app/(site)/resources/page.tsx")).toContain('href: "/resources/podcast"');
    expect(read("app/(site)/tools/vat201-checker/page.tsx")).toContain('href="/tools/vat201-bulk-checker"');
  });

  it("gives the Alberton page its own title, different from the homepage", () => {
    const title = LOCATION_DETAILS.find((l) => l.slug === "alberton")?.metaTitle;
    expect(title).toContain("Alberton");
    expect(read("app/(site)/page.tsx")).not.toContain(`"${title}"`);
  });
});

describe("motion", () => {
  it("gives both moving strips a pause button", () => {
    expect(renderToStaticMarkup(createElement(TrustBar))).toContain('aria-label="Pause moving partner logos"');
    expect(renderToStaticMarkup(createElement(GoogleReviews))).toContain('aria-label="Pause moving reviews"');
    expect(css).toContain('[data-motion-paused="true"] .reviews-track');
  });

  it("draws step lines and pack bars that are visible without JavaScript", () => {
    expect(renderToStaticMarkup(createElement(HowItWorks)).match(/step-line/g)).toHaveLength(3);
    const pack = renderToStaticMarkup(createElement(ManagementPack));
    expect(pack.match(/pack-bar/g)).toHaveLength(5);
    expect(pack).toContain("width:100.0%");
    expect(pack).toContain("width:12.3%");
    expect(pack).not.toContain("data-reveal");
  });

  it("switches the new motion off under reduced motion", () => {
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    for (const cls of [".step-line::after", ".step-ring", ".pack-bar", ".motion-toggle"]) expect(reduced).toContain(cls);
  });
});
