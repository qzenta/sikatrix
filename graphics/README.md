# Article graphics

Source for the drawn accounting graphics in `public/photos/blog`. The website build does not use this folder. Section K of `docs/imagery/imagery-audit-register.md` lists which article uses which graphic.

| File | What it holds |
|---|---|
| `heroes.mjs` | Main pictures, 1200x630 JPEG, drawn as SVG |
| `diagrams.mjs` | Graphics inside an article, 1200 px wide PNG, drawn as HTML |
| `figures.json` | Every figure shown in a diagram. `tests/article-graphics.test.ts` checks them against `lib/rules` |
| `render.mjs` | Draws them in a browser and saves the files |

## Change a graphic

1. Edit the drawing, or the figure in `figures.json`. The medical credits need a look each year after the Budget.
2. In this folder, run `npm install`, then `npm run render`. To draw one, run `node render.mjs` with part of its name. It needs Chrome, FFmpeg and the Inter font on the computer.
3. If a figure or the height of a diagram changed, update the alt text and the size at the end of its `[graphic]` line in the article.

## Licences

The drawings were made for this website, with no stock pictures and no AI image model. Playwright (Apache 2.0) and FFmpeg (LGPL 2.1 or later) are free for a company of any size and are not shipped with the website.
