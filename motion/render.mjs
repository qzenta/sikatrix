// Renders every clip to ../public/motion as an MP4 and a WebP still.
// Set BROWSER to a Chrome or Chromium path to skip Remotion's own browser download.
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia, renderStill } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const here = import.meta.dirname;
const out = path.resolve(process.env.OUT ?? path.join(here, "../public/motion"));
const only = process.argv[2];
mkdirSync(out, { recursive: true });

const browserExecutable = process.env.BROWSER ?? null;
const serveUrl = await bundle({ entryPoint: path.join(here, "src/index.jsx") });
const NAMES = { papers: "papers-to-one-page", feed: "bank-lines-to-slips" };
const video = { serveUrl, browserExecutable, muted: true, imageFormat: "png", colorSpace: "bt709", pixelFormat: "yuv420p" };

for (const composition of await getCompositions(serveUrl, { browserExecutable })) {
  if (only && only !== composition.id) continue;
  const file = path.join(out, NAMES[composition.id]);
  await renderStill({ serveUrl, browserExecutable, composition, frame: 0, imageFormat: "webp", output: `${file}.webp` });
  await renderMedia({ ...video, composition, codec: "h264", crf: 28, x264Preset: "slow", outputLocation: `${file}.mp4` });
  console.log("rendered", composition.id);
}
