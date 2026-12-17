import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";

const sendEmail = vi.fn(async () => undefined);
vi.mock("@/lib/brevo", () => ({ sendEmail: (...args: unknown[]) => sendEmail(...(args as [])) }));

import { POST } from "../app/(site)/api/contact/route";
import ContactForm from "../components/contact/ContactForm";

let ipCounter = 0;
function post(extra: Record<string, unknown>) {
  ipCounter += 1;
  return POST(
    new NextRequest("http://localhost/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${ipCounter}` },
      body: JSON.stringify({
        name: "Test Person",
        email: "test@example.com",
        message: "Please help with my annual financial statements.",
        ...extra,
      }),
    })
  );
}

function sentHtml(callIndex: number): string {
  const call = sendEmail.mock.calls[callIndex] as unknown as [{ html: string }];
  return call[0].html;
}

describe("contact route source field", () => {
  beforeEach(() => sendEmail.mockClear());

  it("accepts source and shows it as a Heard via row in the notification", async () => {
    const res = await post({ source: "Google Maps" });
    expect(res.status).toBe(200);
    const notification = sentHtml(0);
    expect(notification).toContain("Heard via");
    expect(notification).toContain("Google Maps");
  });

  it("escapes source before putting it in the email", async () => {
    const res = await post({ source: '<script>alert("x")</script>' });
    expect(res.status).toBe(200);
    const notification = sentHtml(0);
    expect(notification).not.toContain("<script>");
    expect(notification).toContain("&lt;script&gt;");
  });

  it("trims source and caps it at 60 characters", async () => {
    const res = await post({ source: `   ${"a".repeat(100)}   ` });
    expect(res.status).toBe(200);
    const notification = sentHtml(0);
    expect(notification).toContain("a".repeat(60));
    expect(notification).not.toContain("a".repeat(61));
  });

  it("omits the Heard via row when source is not given", async () => {
    const res = await post({});
    expect(res.status).toBe(200);
    expect(sentHtml(0)).not.toContain("Heard via");
  });

  it("auto-reply states the Saturday hours", async () => {
    await post({});
    expect(sentHtml(1)).toContain("Monday to Friday 08:00 to 17:00, Saturday 08:00 to 13:00");
  });
});

describe("contact form source field", () => {
  const markup = renderToStaticMarkup(createElement(ContactForm));

  it("renders the optional How did you hear about us select with every option", () => {
    expect(markup).toContain("How did you hear about us?");
    expect(markup).toContain('name="source"');
    for (const option of [
      "Google search",
      "Google Maps",
      "LinkedIn",
      "Facebook",
      "X",
      "YouTube",
      "TikTok",
      "WhatsApp",
      "ChatGPT or another AI assistant",
      "Referral from a client or friend",
      "Other",
    ]) {
      expect(markup).toContain(`<option value="${option}">${option}</option>`);
    }
  });

  it("posts source in the JSON body and fires generate_lead and whatsapp_click safely", () => {
    const src = readFileSync("components/contact/ContactForm.tsx", "utf8");
    expect(src).toMatch(/source: ""/);
    expect(src).toContain("body: JSON.stringify(form)");
    expect(src).toContain('lead_source: form.source || "not given"');
    expect(src).toContain('"whatsapp_click", { location: "ContactForm" }');
    expect(src.match(/sendGAEvent\(/g)?.length).toBe(2);
  });
});
