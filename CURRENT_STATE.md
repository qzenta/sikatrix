# CURRENT_STATE.md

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
