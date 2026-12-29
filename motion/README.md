# Motion clips

Source for the short silent clips in `public/motion`. The website build does not use this folder.

| Clip | Where it shows | Length |
|---|---|---|
| `papers-to-one-page` | Homepage, How It Works | 10 s |
| `bank-lines-to-slips` | Services, Cloud Accounting | 9 s |

`render.mjs` draws each frame in a browser and FFmpeg joins the frames into a video. Frame 0 of each clip is the finished picture. The same frame is saved as the `.webp` still, so the page shows the still first and the video takes over without a jump. `components/shared/MotionClip.tsx` plays them.

## Change a clip

1. Edit `scenes.js`. Each scene is a function of time in seconds that returns SVG.
2. In this folder, run `npm install`, then `npm run preview`, and open `preview.html` to watch it.
3. Run `npm run render` to write the files to `public/motion`. It needs Chrome, FFmpeg and the Inter font on the computer.

## Licences

Every tool here is free for a company of any size, commercial work included.

| Tool | Licence | Where it says so |
|---|---|---|
| `scenes.js` and `render.mjs` | Written for this website | This repository |
| Playwright (`playwright-core`) | Apache 2.0 | https://github.com/microsoft/playwright/blob/main/LICENSE |
| FFmpeg, with x264 | LGPL 2.1 or later, GPL 2 or later with x264 | https://ffmpeg.org/legal.html |

FFmpeg runs on the computer that makes the clips. It is not shipped with the website.
