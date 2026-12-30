import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const state = vi.hoisted(() => ({
  value: { ok: true, clients: [], engagements: [], truncated: false, today: "2026-12-14" } as unknown,
}));
vi.mock("@/lib/workspace/load", () => ({
  loadWorkspace: async () => state.value,
}));

// Outside Next's bundler `next/script` stays externalised, so the real
// GoogleAnalytics emits nothing during a bare server render. Mirror its
// markup here so the test can assert SiteLayout renders GA with the env ID.
vi.mock("@next/third-parties/google", async () => {
  const React = await import("react");
  return {
    GoogleAnalytics: ({ gaId }: { gaId: string }) =>
      React.createElement(
        React.Fragment,
        null,
        React.createElement("script", {
          id: "_next-ga-init",
          dangerouslySetInnerHTML: {
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`,
          },
        }),
        React.createElement("script", {
          id: "_next-ga",
          src: `https://www.googletagmanager.com/gtag/js?id=${gaId}`,
        })
      ),
  };
});

// next/font/local only works inside Next's compiler, so stand in for the font.
vi.mock("next/font/local", () => ({
  default: () => ({ variable: "font-inter", className: "font-inter", style: {} }),
}));

import RootLayout from "../app/layout";
import SiteLayout from "../app/(site)/layout";
import WorkspaceLayout from "../app/workspace/layout";
import WorkspacePage from "../app/workspace/page";
import ContactPage from "../app/(site)/contact/page";

const FORBIDDEN = [
  "clarity.ms",
  "googletagmanager",
  "gtag",
  "va.vercel-scripts",
  "vercel/analytics",
  "speed-insights",
  "wa.me",
];

async function renderWorkspaceRoute() {
  const page = await WorkspacePage();
  return renderToStaticMarkup(
    h(RootLayout, null, h(WorkspaceLayout, null, page))
  );
}

function renderPublicPage() {
  return renderToStaticMarkup(
    h(RootLayout, null, h(SiteLayout, null, h(ContactPage)))
  );
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_GA_ID = "G-TEST123456";
});

describe("/workspace loads no public chrome, analytics or third-party scripts", () => {
  it("renders the workspace route without any tracker, analytics or WhatsApp float", async () => {
    const html = await renderWorkspaceRoute();
    expect(html).toContain("Staff workspace");
    for (const token of FORBIDDEN) {
      expect(html, `workspace HTML leaked ${token}`).not.toContain(token);
    }
  });

  it("keeps the root layout free of public chrome and trackers", () => {
    const root = fs.readFileSync("app/layout.tsx", "utf8");
    for (const token of FORBIDDEN) {
      expect(root, `app/layout.tsx leaked ${token}`).not.toContain(token);
    }
    expect(root).not.toMatch(/Header|Footer|CookieBanner|GoogleAnalytics/);
  });

  it("gives the workspace its own noindex layout", () => {
    const layout = fs.readFileSync("app/workspace/layout.tsx", "utf8");
    expect(layout).toMatch(/index:\s*false/);
    expect(layout).toMatch(/follow:\s*false/);
    for (const token of FORBIDDEN) {
      expect(layout, `app/workspace/layout.tsx leaked ${token}`).not.toContain(token);
    }
  });
});

describe("public pages load Clarity and Google Analytics only after cookie consent", () => {
  it("server-renders a public page with no tracker before the visitor accepts", () => {
    const html = renderPublicPage();
    expect(html).not.toContain("clarity.ms");
    expect(html).not.toContain("googletagmanager");
    expect(html).not.toContain("G-TEST123456");
  });

  it("wires Clarity and GA from the site layout through the consent gate only", () => {
    const site = fs.readFileSync("app/(site)/layout.tsx", "utf8");
    expect(site).toContain("<ConsentAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />");
    expect(site).not.toContain("clarity.ms");
    expect(site).not.toContain("<GoogleAnalytics");
    expect(site).toContain("wa.me");
  });

  it("loads the trackers only when the saved choice is accepted", () => {
    const gate = fs.readFileSync("components/ui/ConsentAnalytics.tsx", "utf8");
    expect(gate).toContain("clarity.ms");
    expect(gate).toContain('from "@next/third-parties/google"');
    expect(gate).toContain('=== "accepted"');
    expect(gate).toContain("if (!accepted) return null;");
  });

  it("tells the gate when the visitor accepts or declines", () => {
    const banner = fs.readFileSync("components/ui/CookieBanner.tsx", "utf8");
    expect(banner).toContain('localStorage.setItem(CONSENT_KEY, "accepted")');
    expect(banner).toContain('localStorage.setItem(CONSENT_KEY, "declined")');
    expect(banner.match(/dispatchEvent\(new Event\(CONSENT_EVENT\)\)/g)?.length).toBe(2);
  });
});
