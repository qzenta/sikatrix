# HANDOFF.md

## 2026-12-29: deadline chart in the homepage slider

- Branch `feat/hero-deadline-chart`. If a filing rule changes in `lib/rules`, `tests/deadline-chart.test.ts` says which month in `DeadlineChart.tsx` to update.

---

## 2026-12-29: motion clips

- Branch `feat/motion-clips`. Start with `motion/README.md` for how clips are made and changed.
- The hero, reviews, prices and calculators were left alone on purpose. Do not animate exact figures in the calculators.
- Not done: merge, deployment, full `npm run check`.

---

## 2026-12-14 — PR B5 (SIK-GOV-2026-12-13-02) workspace security

- Branch `feat/workspace-b5-security`, cut from `master` at `5859386`. No commit/push yet.
- Status count gap closed: null/blank Status is its own "Not set" value; Summary shows a "Status not set" count; Clients has `filter=not-set` and labels blank status "Not set".
- Security hardening (small, deliberate): workspace only on `staff.sikatrix.com`; JWT email must be `daniel@` or `bernice@sikatrix.com`; other hosts/emails get 403 even with a valid token. This is defence in depth on top of Cloudflare Access.
- Added `npm run check` (`tsc --noEmit && vitest run && next build`) and `docs/workspace-security.md` (what is protected, how, go-live checklist).
- Evidence: `npm run check` green — tsc clean, 13 files / 196 tests, 107/107 static pages.
- Not done: no deploy, publication, DNS, Cloudflare Access, credential or environment change. Owner approval gates production.
- Note: `docs/workspace/b1-setup.md` is the historical B1 doc; B5 behaviour is in `docs/workspace-security.md`.

---

## 2026-12-14 — PR #61 (B4) route-group isolation

- Branch `feat/workspace-b4-views`. Public routes now live in `app/(site)/` with the public chrome in `app/(site)/layout.tsx`; `app/layout.tsx` is a bare shell. `app/workspace/layout.tsx` keeps the staff area free of trackers and noindex.
- Public URLs did not change. `app/api` moved under `app/(site)/api` but API/cron URLs are unchanged.
- Evidence: `vitest run` 12 files / 188 tests passed; `next build` 107/107 static pages; local `next start` 94/94 public routes HTTP 200.
- Not done: no deploy, publication, credential or DNS change.

---

# HANDOFF.md — sprint cycle 2026-11-04

Fast orientation for the next worker (or the owner). Full governance in `AGENTS.md`; MEDIA-001 handover still applies to `docs/media-001/` and is untouched by this sprint.

## What was done
- Branch `feat/sikatrix-opencode-cycle3-20261104` (from `origin/master` @ `a83093a`). Uncommitted.
- Single file edited: `content/posts/dtic-business-visa-waiver-factual-findings-report.md`
  1. Verification-log HTML comment (acceptance check 7, last verified 2026-11-04) after frontmatter.
  2. "waiver step alone can take up to 12 months to process" → "DHA has not published a standard processing time for the waiver step, and applicants should expect it to extend if the department requests additional information."
- Packages B (calendar), C (CSS animation) and D (redirects) verified — no code changes to B/C; D is out of repo scope (see CURRENT_STATE.md).
- Tests: compliance calendar 18/18 pass; `tsc --noEmit` clean; `npm run build` clean (106 pages).

## What this session did NOT do
- No commit, push, PR, merge, deploy, production action, content change anywhere else.
- No change to `package.json`, `package-lock.json`, shared components, config, CSP, Clarity script, robots.ts, DNS.

## Evidence trail
- `git diff` per change shown to owner in-session.
- `git status` clean except the one post file (package lock restored).

## Known open item
- Post-count discrepancy: 34 non-draft post files on disk vs handoff baseline of 29 live posts. Not resolved; owner decision required before any deletion/publication work.
