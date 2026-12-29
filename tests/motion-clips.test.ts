import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import HowItWorks from "../components/home/HowItWorks";
import MotionClip from "../components/shared/MotionClip";

const root = path.resolve(__dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");
const size = (p: string) => fs.statSync(path.join(root, "public/motion", p)).size;

const CLIPS = ["papers-to-one-page", "bank-lines-to-slips"];

describe("motion clips", () => {
  it("ships a small video and a small still for each clip", () => {
    for (const clip of CLIPS) {
      expect(size(`${clip}.mp4`)).toBeLessThan(550_000);
      expect(size(`${clip}.webp`)).toBeLessThan(40_000);
    }
  });

  it("sends only the still in the page itself, so no video loads until it is in view", () => {
    const html = renderToStaticMarkup(
      createElement(MotionClip, { name: CLIPS[0], alt: "What it shows", about: "slips", sizes: "100vw" })
    );
    expect(html).toContain('alt="What it shows"');
    expect(html).toContain("papers-to-one-page.webp");
    expect(html).toContain("aspect-video");
    expect(html).not.toContain("<video");
    expect(html).not.toContain(".mp4");
  });

  it("keeps the still under reduced motion and gives everyone a pause button", () => {
    const source = read("components/shared/MotionClip.tsx");
    expect(source).toContain('matchMedia("(prefers-reduced-motion: reduce)")');
    expect(source).toContain('"Pause" : "Play"');
    expect(source).toContain("muted");
  });

  it("shows the clip in place of the photo in How It Works, and keeps the 30 days line", () => {
    const html = renderToStaticMarkup(createElement(HowItWorks));
    expect(html).not.toContain("how-it-works.jpg");
    expect(html.replace(/<[^>]+>/g, "")).toContain("Up and running within 30 days of your first call.");
    expect(html).toContain("papers-to-one-page.webp");
    expect(html).toContain("Example figures, not a real client.");
  });

  it("puts the bank clip on the cloud accounting page in place of the old photo", () => {
    const page = read("app/(site)/services/[slug]/page.tsx");
    expect(page).toContain('name: "bank-lines-to-slips"');
    expect(page).not.toContain("cloud-accounting-content.jpg");
  });

  it("adds no video tool to the website itself", () => {
    const { dependencies = {}, devDependencies = {} } = JSON.parse(read("package.json"));
    const names = Object.keys({ ...dependencies, ...devDependencies });
    expect(names.filter((name) => name.toLowerCase().includes("remotion"))).toEqual([]);
    expect(Object.keys(JSON.parse(read("motion/package.json")).dependencies)).toEqual(["playwright-core"]);
  });
});
