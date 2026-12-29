// Draws every clip frame by frame in a browser and saves it to ../public/motion as an MP4 and a WebP still.
// Needs FFmpeg on the PATH and a Chrome or Chromium browser. Set BROWSER to its path if Chrome is not found.
//   node render.mjs            all clips
//   node render.mjs papers     one clip
//   node render.mjs --preview  writes preview.html, which plays every clip in a browser
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { PIECES } from "./scenes.js";

const here = import.meta.dirname;
const out = path.resolve(process.env.OUT ?? path.join(here, "../public/motion"));
const FPS = 30;
const NAMES = { papers: "papers-to-one-page", feed: "bank-lines-to-slips" };
const svg = (id) =>
  `<svg id="${id}" viewBox="0 0 1280 720" width="1280" height="720" style="display:block" font-family="Inter, system-ui, sans-serif"></svg>`;

if (process.argv[2] === "--preview") {
  const scenes = readFileSync(path.join(here, "scenes.js"), "utf8").replace(/export\s*\{\s*PIECES\s*\};?/, "");
  const loop = `const draw=(now)=>{for(const [id,p] of Object.entries(PIECES))document.getElementById(id).innerHTML=p.f((now/1000+p.start)%p.d);requestAnimationFrame(draw)};requestAnimationFrame(draw);`;
  const page = `<!doctype html><meta charset="utf-8"><title>Motion clips</title><body>${Object.keys(PIECES).map(svg).join("<br>")}<script type="module">${scenes}\n${loop}</script>`;
  writeFileSync(path.join(here, "preview.html"), page);
  console.log("wrote preview.html");
  process.exit(0);
}

const run = (args) => {
  const child = spawn("ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: ["pipe", "inherit", "inherit"] });
  const done = once(child, "close").then(([code]) => {
    if (code !== 0) throw new Error(`ffmpeg stopped with code ${code}`);
  });
  return { stdin: child.stdin, done };
};

const only = process.argv[2];
if (only && !PIECES[only]) throw new Error(`No clip called "${only}". Clips: ${Object.keys(PIECES).join(", ")}`);
mkdirSync(out, { recursive: true });
const where = process.env.BROWSER ? { executablePath: process.env.BROWSER } : { channel: "chrome" };
const browser = await chromium.launch({ ...where, args: ["--force-color-profile=srgb"] });
try {
  for (const [id, piece] of Object.entries(PIECES)) {
    if (only && only !== id) continue;
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.setContent(`<body style="margin:0">${svg("clip")}`);
    const file = path.join(out, NAMES[id]);
    const video = run([
      "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
      "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-tune", "animation",
      // Extra bits for the soft background, which goes blocky at this file size otherwise.
      "-x264-params", "aq-mode=3:aq-strength=1.4",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
      "-movflags", "+faststart", "-an", `${file}.mp4`,
    ]);
    for (let frame = 0; frame < piece.d * FPS; frame++) {
      // Frame 0 is the finished picture, then the loop runs round to it again.
      const markup = piece.f((frame / FPS + piece.start) % piece.d);
      await page.evaluate(async (html) => {
        document.getElementById("clip").innerHTML = html;
        await document.fonts.ready;
      }, markup);
      const png = await page.screenshot({ type: "png" });
      if (frame === 0) {
        const still = run(["-f", "image2pipe", "-c:v", "png", "-i", "-", "-c:v", "libwebp", "-quality", "80", `${file}.webp`]);
        still.stdin.end(png);
        await still.done;
      }
      if (!video.stdin.write(png)) await once(video.stdin, "drain");
    }
    video.stdin.end();
    await video.done;
    await page.close();
    console.log("rendered", id);
  }
} finally {
  await browser.close();
}
