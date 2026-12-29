import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Hero from "../components/home/Hero";

const source = fs.readFileSync(path.resolve(__dirname, "../components/home/Hero.tsx"), "utf8");
const html = renderToStaticMarkup(createElement(Hero));

describe("Cycle 4 home hero", () => {
  it("uses the approved photography on slides 1 and 3 and the deadline chart on slide 2", () => {
    expect(source).toContain('"/photos/home/hero-slide-1.jpg"');
    expect(source).not.toContain('"/photos/home/hero-slide-2.jpg"');
    expect(source.match(/photo: \{/g)).toHaveLength(2);
    expect(source).toContain("<DeadlineChart note={slide.panelNote} />");
    expect(source).toContain('"/photos/home/hero-slide-3.jpg"');
    expect(source).not.toContain('"/hero/slide-1.webp"');
    expect(source).not.toContain('"/hero/slide-2.webp"');
    expect(source).not.toContain('"/hero/slide-3.webp"');
    expect(source.toLowerCase()).not.toMatch(/logo|wordmark/);
  });

  it("renders the advisory pillar, headline, copy and two calls to action", () => {
    expect(html).toContain("Local advisory");
    expect(html).toContain("The accountant");
    expect(html).toContain("Since 2017");
    expect(html).toContain("Black businesswoman presenting financial results to colleagues");
    expect(html).toContain("Book a free consultation");
    expect(html).toContain("View pricing");
    expect(html).toContain("Slide 1 of 3: Local advisory");
    expect((html.match(/<h1/g) || []).length).toBe(1);
    expect(html).not.toContain("148+");
    expect(source).not.toContain("rotateY");
  });

  it("exposes accessible manual controls and a live slide indicator", () => {
    expect(html).toContain('aria-label="Go to slide 1: Local advisory"');
    expect(html).toContain('aria-label="Go to slide 2: Tax compliance"');
    expect(html).toContain('aria-label="Go to slide 3: Cloud accounting"');
    expect(html).toContain('aria-label="Previous slide"');
    expect(html).toContain('aria-label="Next slide"');
    expect(html).toContain('aria-current="true"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("1/3");
    expect(html.match(/aria-current="true"/g)).toHaveLength(1);
  });

  it("has manual navigation only", () => {
    expect(source).not.toMatch(/useEffect|setTimeout|setInterval/);
    expect(source).toContain("onClick={() => goTo(index)}");
    expect(source).toContain("onClick={prev}");
    expect(source).toContain("onClick={next}");
  });

  it("respects reduced motion preferences", () => {
    expect(source).toContain('<MotionConfig reducedMotion="user">');
  });

  it("keeps a stable responsive visual panel", () => {
    expect(source).toContain("lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]");
    expect(source).toContain("lg:h-[min(46svh,440px)]");
    expect(source).toContain("max-h-[46svh]");
    expect(source).toContain("min-w-0");
    expect(source).toContain('sizes="(max-width: 1024px) 100vw, 42vw"');
  });

  it("reserves the tallest slide's text height on mobile to avoid layout shift", () => {
    expect(source).toContain("min-h-[92px] text-sm");
    expect(source).toContain("sm:min-h-[72px] sm:text-base md:min-h-[56px] lg:min-h-[72px]");
    expect(source).toContain("min-h-[66px] flex-wrap gap-x-5 gap-y-1.5 sm:min-h-[40px]");
  });
});
