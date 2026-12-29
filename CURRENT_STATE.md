# CURRENT_STATE.md

## 2026-12-29: deadline chart in the homepage slider

Branch: `feat/hero-deadline-chart`, cut from `master` at `737f47f`. Requested by the owner on 29 December 2026.

- Slide 2 (Tax compliance) of `components/home/Hero.tsx` shows `components/home/DeadlineChart.tsx` in place of the photo. Slides 1 and 3, and all the text, are unchanged.
- The chart counts the 23 SARS returns of one example company (staff, VAT Category A, February year-end). `tests/deadline-chart.test.ts` works the counts out from `lib/rules/client-calendar.ts`.
- The movement is CSS in `app/globals.css`, about three seconds, once each time the slide opens. No video, no new package.
- `/photos/home/hero-slide-2.jpg` stays: the Alberton and Germiston pages use it.
- Tests run in a stand-in runner only. The full `npm run check` has NOT been run.

---

## 2026-12-29: motion clips

Branch: `feat/motion-clips`, cut from `master` at `f06bed1`. Requested by the owner on 29 December 2026.

### What changed
- Two silent clips in `public/motion` (about 530 KB and 390 KB, loaded only when in view): `papers-to-one-page` (homepage, How It Works, in place of the photo; the "Up and running within 30 days" line stays as text beside it) and `bank-lines-to-slips` (Cloud Accounting page, in place of `cloud-accounting-content.jpg`).
- `components/shared/MotionClip.tsx` plays them: still first, video only when in view, pause button, still only under reduced motion.
- `motion/` holds the source and a small renderer (Playwright and FFmpeg, both free for a company of any size; see `motion/README.md`). It is not part of the website build, and `package.json` is unchanged.
- New tests: `tests/motion-clips.test.ts`.

### Evidence
- `motion-clips` (6), `links-structure` (7) and `home-hero` (7) pass in a stand-in runner with stubbed Next.js, icon and motion packages. The full `npm run check` has NOT been run.
- Browser test of the component: no video request before the clip is in view, pause and play work, a paused clip stays paused after scrolling, no video under reduced motion, page height does not change.

### Not done
- No merge or deployment. The owner merges.

---

## 2026-12-14 — PR B5 (SIK-GOV-2026-12-13-02) workspace security

Branch: `feat/workspace-b5-security`, cut from `master` at `5859386` (includes merged B4).

### What changed
- Status count gap: null/blank Status is treated as its own "Not set" value. `summarize()` now returns `statusNotSet`; the Summary shows a "Status not set" card; the Clients list gains a `filter=not-set` view and labels blank status "Not set". No row silently drops out.
- App-level security hardening in `lib/workspace/access-jwt.ts` + `middleware.ts`: the workspace is served only on `staff.sikatrix.com`, and the JWT `email` claim must be `daniel@sikatrix.com` or `bernice@sikatrix.com` (case-insensitive, defence in depth on top of Cloudflare Access). A valid token on `*.vercel.app`, `www`, apex or any other host is refused.
- Fixed the pre-existing `tsc` error in `tests/workspace-auth.test.ts` (`kid` on `JsonWebKey`).
- Added `npm run check` (`tsc --noEmit && vitest run && next build`).
- New tests: `tests/workspace-security.test.ts` (raw rows with secrets load read-only and leak into no rendered view), plus auth/views/rules additions.
- New `docs/workspace-security.md`: what is protected, how, and the go-live checklist.

### Evidence
- `npm run check`: `tsc --noEmit` clean; `vitest run` 13 files / 196 tests passed; `next build` 107/107 static pages.
- Targeted: `workspace-auth` 16, `workspace-views` 17, `workspace-rules` 32, `workspace-security` 3.

### Not done
- No commit, push, PR, merge, deploy, DNS, Cloudflare Access, credential or environment change. Owner approval still gates production.
- `docs/workspace/b1-setup.md` is historical (B1) and not rewritten; B5 behaviour is documented in `docs/workspace-security.md`.

---

## 2026-12-14 — PR #61 (B4) workspace isolation fix

Branch: `feat/workspace-b4-views`.

### What changed
- Public pages/routes moved with `git mv` into `app/(site)/`; public URLs unchanged.
- `app/layout.tsx` reduced to a bare `<html>/<body>` shell with `globals.css` and site metadata.
- Public chrome moved to `app/(site)/layout.tsx`: Header, Footer, CookieBanner, JSON-LD, Microsoft Clarity, Google Analytics, Vercel Analytics, Speed Insights, contact and WhatsApp floats.
- Added `app/workspace/layout.tsx`: no third-party scripts/analytics, `robots` noindex.
- Added `tests/analytics-isolation.test.ts`; updated `tests/dtic-article.test.ts` for the route-group path.

### Evidence
- `vitest run`: 12 files, 188 tests passed.
- `next build`: succeeded; 107/107 static pages generated (unchanged).
- Local `next start` probe: 94/94 prerendered public routes returned HTTP 200. `/workspace` excluded (gated 403 by middleware without Cloudflare Access).
- `app/api` also moved under `app/(site)/api`; API and Vercel cron URLs are unchanged because route handlers are unaffected by layouts.
- GA still requires `NEXT_PUBLIC_GA_ID` at build time, as before.

### Not done
- No production deployment or publication; no credentials, DNS or environment changes.

---

## Previous cycle — sprint cycle 2026-11-04

Branch: `feat/sikatrix-opencode-cycle3-20261104`, cut from `origin/master` at `a83093a`.

## Packages (sikatrix-web-sprint skill)

### Package A — DTIC Business Visa waiver article (content/posts/dtic-business-visa-waiver-factual-findings-report.md)
- Content verified against current authoritative sources (DHA, DTIC, Immigration Regulations, VRS portal, parliamentary reply NW3072E/RNW2959 dated 22 May 2026).
- Inert HTML-comment verification log (acceptance check 7, last verified 2026-11-04) inserted after frontmatter, before body. Not rendered by the site (ArticleContent strips HTML comments), but visible in this file's diff.
- Unverifiable claim "waiver step alone can take up to 12 months to process" (line 56) replaced with: "DHA has not published a standard processing time for the waiver step, and applicants should expect it to extend if the department requests additional information."

### Package B — 2026/27 SME compliance calendar
- Verified. `npx vitest run tests/compliance-calendar.test.ts`: 18/18 passed. `npx tsc --noEmit`: clean.
- No changes made to calendar code.

### Package C — CSS animation
- Verified. No gap found. No changes made.

### Package D — redirects / deindex health
- Apex-domain (non-www → https) requests return 307 via Vercel at platform/DNS layer before reaching the repo; redirect configuration lives in Vercel project settings, not in this repository. Reported to owner for review; out of repo scope.
- `mail.sikatrix.com` resolves via Cloudflare proxy but serves no working origin (HTTP error 530 / origin unreachable). Left untouched. Reported to owner.

## Verification run this session
- `npm install`: 446 packages, no errors. A transient npm-lockfile drift was produced and reverted (`git checkout -- package-lock.json`), so package lock state is unchanged from `origin/master`.
- `npm run build`: passed. 106 static pages, 0 errors, 0 lint/type warnings (only a stale-browserslist-data notice).

## Open items for owner
- Post-count reconciliation: repo contains 34 non-draft post files, while the handoff baseline states 29 live posts. Cause not established; needs owner confirmation of the authoritative live count.

## Commit status
- No commit, push, merge or deploy has occurred this session.
- Only file changed on branch: `content/posts/dtic-business-visa-waiver-factual-findings-report.md`.
- `package-lock.json` is clean (restored via `git checkout --` after an accidental npm-lock drift).
