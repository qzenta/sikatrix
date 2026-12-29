# Motion clips

Source for the short silent clips in `public/motion`, made with [Remotion](https://www.remotion.dev). The website build does not use this folder, and Remotion is not a dependency of the website.

| Clip | Where it shows | Length |
|---|---|---|
| `papers-to-one-page` | Homepage, How It Works | 10 s |
| `bank-lines-to-slips` | Services, Cloud Accounting | 9 s |

Frame 0 of each clip is the finished picture. The same frame is saved as the `.webp` still, so the page shows the still first and the video takes over without a jump. `components/shared/MotionClip.tsx` plays them.

## Change a clip

1. Edit `src/scenes.js`. Each scene is a function of time in seconds that returns SVG.
2. In this folder, run `npm install`, then `npm run studio` to watch it.
3. Run `npm run render` to write the files to `public/motion`. The Inter font must be installed on the computer.

## Licence

Remotion is free for individuals and for companies with up to three employees. Larger companies need a paid licence: https://www.remotion.dev/license. Clips are rendered to video files because the Remotion Player on a website falls under a paid plan.
