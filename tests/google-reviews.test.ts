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
  { name: "Trevor Meleki", text: "Everytime I asked for the assistance,they are always on time and the work is 100% right and on time, try them you will never be disappointed" },
  { name: "Evelyn Akosua Nyarko", text: "Best accounting firm ever, helped with all my sars complaints." },
  { name: "Dolly ILunga", text: "Your services are good and efficient. You are patient with clients also Your prices are affordable." },
  { name: "Mr Tee", text: "Sikatrix Accountants are professional they helped me with my tax services in Pretoria." },
  { name: "Albert Johnson", text: "Sikatrix delivers to satisfaction. Real professionals you’ll be happy going back to" },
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

  it("links to the Google reviews page, shows no founder card and renders the marquee copy", () => {
    expect(html).toContain(esc(GOOGLE_REVIEWS_URL));
    expect(html).not.toContain("Daniel Amoah");
    expect(html).toContain('aria-label="4 out of 5 stars"');
    expect(html).toContain("reviews-dup");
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
