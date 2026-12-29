# NEXT_ACTIONS.md

## 2026-12-29: deadline chart in the homepage slider

- Owner: open slide 2 on the Vercel preview, then merge.
- Run `npm run check` on a machine with the packages installed.

---

## 2026-12-29: motion clips

- Owner: watch both clips on the Vercel preview, then merge.
- Run `npm run check` on a machine with the packages installed.
- After merge, check the homepage and `/services/cloud-accounting` on a phone.

---

## 2026-12-14 — PR B5 (SIK-GOV-2026-12-13-02) workspace security

Branch: `feat/workspace-b5-security`.

- Re-run `npm run check` after any further change; it must stay green (tsc, vitest, next build).
- Review the intended security change: only `staff.sikatrix.com` and only `daniel@`/`bernice@sikatrix.com` may reach `/workspace`. Confirm this matches the Access policy before go-live.
- Owner only: production env vars (`CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`, `NOTION_CLIENT_WORKSPACE_TOKEN`), the Access app on `staff.sikatrix.com`, DNS, and the Vercel domain. Checklist in `docs/workspace-security.md`.
- Open the PR for review with the B5 summary; do not merge or deploy without owner approval.
- If `staff.sikatrix.com` is not the final host, update `WORKSPACE_HOST` in `lib/workspace/access-jwt.ts` before deployment.

---

## 2026-12-14 — PR #61 (B4)

- Re-run `npm test` and `npm run build` if further changes land on `feat/workspace-b4-views`.
- When reviewing, confirm `/workspace` HTML is free of `clarity.ms`, `googletagmanager`, `gtag`, `va.vercel-scripts`, `vercel/analytics`, `speed-insights` and `wa.me` (covered by `tests/analytics-isolation.test.ts`).
- Production build of public pages should be done with `NEXT_PUBLIC_GA_ID` set if GA is expected (unchanged behaviour).

---

# NEXT_ACTIONS.md — sprint cycle 2026-11-04

## Awaiting owner
- Decide on the 34-vs-29 post-count discrepancy (repo files vs handoff baseline). Establish which count is authoritative before any content pruning or publication decisions.
- Review Package D findings (apex-domain 307 redirect at Vercel platform layer; mail.sikatrix.com origin HTTP 530) — both need owner-level action since they sit outside this repo.

## Next agent steps (on branch feat/sikatrix-opencode-cycle3-20261104)
1. Commit the single changed file once owner approves:
   `content/posts/dtic-business-visa-waiver-factual-findings-report.md`
   (contains: verification-log HTML comment + 12-months claim replacement)
2. Open PR to `master` for owner preview, per sprint skill. Do not push/merge without explicit approval.
3. After merge, verify live URL `resources/dtic-business-visa-waiver-factual-findings-report` renders the corrected timing sentence.

## Do not touch this session
- `package-lock.json` — already restored to origin state.
- `docs/media-001/*` — belongs to the separate MEDIA-001 podcast workstream.
