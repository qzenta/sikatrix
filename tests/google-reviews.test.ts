import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GoogleReviews from "../components/home/GoogleReviews";
import { GOOGLE_REVIEWS_URL } from "../lib/google-reviews";
import { buildLocalBusinessSchema } from "../lib/metadata";

const html = renderToStaticMarkup(createElement(GoogleReviews));

// React escapes these characters in text nodes; the visible text is unchanged.
const esc = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

const REVIEWS = [
  {
    name: "Henry Akpai",
    text: "Hands down the most responsive accounting firm we’ve ever worked with. They answer emails and calls within hours, not days, and always explain complex tax or bookkeeping issues in plain English. …",
  },
  {
    name: "Taguma Maruva",
    text: "I would like to sincerely thank Sikatrix Business Accountants for the outstanding service and professional assistance in registering my company, Maruva Metal Solutions. The entire process was handled efficiently, clearly, and with great attention to detail. …",
  },
  {
    name: "Mabel Alexander",
    text: "I'm very pleased with Sikatrix Accountants, they provide specialised accounting, payroll and tax services. I would recommend Sikatrix Accountants to anyone, they are very professional and affordable.",
  },
  {
    name: "TT. K",
    text: "Viem Construction approves. These guys are hands on. As the director of Viem, I must say we are happy clients. They are Quick and efficient to suite your needs. …",
  },
];

describe("Google reviews section", () => {
  it("renders each of the four reviews exactly as written", () => {
    for (const r of REVIEWS) {
      expect(html).toContain(esc(r.name));
      expect(html).toContain(esc(r.text));
    }
  });

  it("links to the Google reviews page and shows the credentials", () => {
    expect(html).toContain(esc(GOOGLE_REVIEWS_URL));
    expect(html).toContain("45969");
    expect(html).toContain("PR-0104889");
  });

  it("contains no em dash and no rating aggregate", () => {
    expect(html).not.toContain("—");
    expect(html).not.toMatch(/AggregateRating|ratingValue|reviewCount/);
  });
});

describe("LocalBusiness schema payment", () => {
  it("accepts EFT only", () => {
    const schema = buildLocalBusinessSchema();
    expect(schema.paymentAccepted).toBe("EFT");
    expect(JSON.stringify(schema)).not.toContain("Credit Card");
  });
});
