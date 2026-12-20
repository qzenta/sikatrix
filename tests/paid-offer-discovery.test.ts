import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AI_AUDIT_SERVICE, serviceFromQuery } from "../lib/contact-prefill";
import ContactForm from "../components/contact/ContactForm";
import ForPracticesCard from "../components/marketing/ForPracticesCard";

const read = (p: string) => readFileSync(p, "utf8");

describe("contact form service prefill", () => {
  it("maps the audit query value to the form label", () => {
    expect(serviceFromQuery("?service=ai-visibility-audit")).toBe(AI_AUDIT_SERVICE);
    expect(serviceFromQuery("?service=AI-Visibility-Audit")).toBe(AI_AUDIT_SERVICE);
  });

  it("ignores unknown or missing values", () => {
    expect(serviceFromQuery("")).toBe("");
    expect(serviceFromQuery("?service=<script>")).toBe("");
    expect(serviceFromQuery("?other=1")).toBe("");
  });

  it("offers the audit as a service option", () => {
    const html = renderToStaticMarkup(createElement(ContactForm));
    expect(html).toContain(`>${AI_AUDIT_SERVICE}</option>`);
  });
});

describe("paths to the AI visibility audit", () => {
  it("sidebar card links to the offer page", () => {
    const html = renderToStaticMarkup(createElement(ForPracticesCard));
    expect(html).toContain('href="/ai-visibility-audit"');
    expect(html).toContain("first report free");
  });

  it("names only assistants the audit checks and promises no recommendation", () => {
    const card = renderToStaticMarkup(createElement(ForPracticesCard));
    expect(card).toContain("Find out what ChatGPT, Copilot and Google&#x27;s AI say about your firm.");
    for (const s of [card, read("app/(site)/tools/page.tsx")]) {
      expect(s).not.toMatch(/Gemini/);
      expect(s).not.toMatch(/recommend your firm/);
    }
  });

  it("is linked from the footer, tools index, pricing page, both firm tools and llms.txt", () => {
    expect(read("components/layout/Footer.tsx")).toContain('{ label: "For accountants", href: "/ai-visibility-audit" }');
    expect(read("app/(site)/tools/page.tsx")).toContain('href="/ai-visibility-audit"');
    expect(read("app/(site)/pricing/page.tsx")).toContain('href="/ai-visibility-audit"');
    expect(read("app/(site)/tools/vat201-checker/page.tsx")).toContain("<ForPracticesCard />");
    expect(read("app/(site)/tools/client-deadline-calendar/page.tsx")).toContain("<ForPracticesCard />");
    expect(read("public/llms.txt")).toContain("(https://www.sikatrix.com/ai-visibility-audit)");
  });

  it("sends the audit page's request button to the prefilled form", () => {
    expect(read("app/(site)/ai-visibility-audit/page.tsx")).toContain('primaryHref="/contact?service=ai-visibility-audit"');
  });

  it("states the approved price only", () => {
    for (const p of ["app/(site)/tools/page.tsx", "app/(site)/pricing/page.tsx", "public/llms.txt"]) {
      const s = read(p);
      expect(s).toContain("R499 per website per month");
      expect(s).not.toMatch(/R(?!499)\d+ per website/);
    }
  });
});
