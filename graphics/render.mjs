// Draws the article graphics in a browser and saves them to ../public/photos/blog.
// Needs Chrome or Chromium, FFmpeg on the PATH and the Inter font. Set BROWSER to the browser's path if Chrome is not found.
//   node render.mjs            everything
//   node render.mjs vat        only the graphics whose name contains "vat"
import { spawnSync } from "node:child_process";
import { mkdirSync, statSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { HEROES, drawHero } from "./heroes.mjs";
import { DIAGRAMS, drawDiagram } from "./diagrams.mjs";

const out = path.resolve(process.env.OUT ?? path.join(import.meta.dirname, "../public/photos/blog"));
const only = process.argv[2] ?? "";
mkdirSync(out, { recursive: true });
const convert = (png, file, args) => {
  const raw = path.join(out, "_raw.png");
  writeFileSync(raw, png);
  const done = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, ...args, "-map_metadata", "-1", file], { stdio: "inherit" });
  rmSync(raw);
  if (done.status !== 0) throw new Error(`ffmpeg could not write ${file}`);
};

const browser = await chromium.launch({
  ...(process.env.BROWSER ? { executablePath: process.env.BROWSER } : { channel: "chrome" }),
  args: ["--force-color-profile=srgb"],
});
try {
  for (const name of Object.keys(HEROES).filter((n) => n.includes(only))) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.setContent(`<body style="margin:0">${drawHero(name)}`);
    await page.evaluate(() => document.fonts.ready);
    const file = path.join(out, `${name}.jpg`);
    convert(await page.screenshot({ type: "png" }), file, ["-q:v", "3", "-pix_fmt", "yuvj420p"]);
    console.log(name, "1200x630", `${Math.round(statSync(file).size / 1024)} KB`);
    await page.close();
  }
  for (const name of Object.keys(DIAGRAMS).filter((n) => n.includes(only))) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    await page.setContent(drawDiagram(name));
    await page.evaluate(() => document.fonts.ready);
    const height = await page.evaluate(() => Math.ceil(document.querySelector("main").getBoundingClientRect().height));
    await page.setViewportSize({ width: 1200, height });
    const file = path.join(out, `${name}.png`);
    convert(await page.screenshot({ type: "png" }), file, ["-vf", "split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a"]);
    console.log(name, `1200x${height}`, `${Math.round(statSync(file).size / 1024)} KB`);
    await page.close();
  }
} finally {
  await browser.close();
}
