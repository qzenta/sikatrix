# Staff Workspace security (PR B5)

Governance: SIK-GOV-2026-12-13-02. Scope: the read-only staff workspace at
`/workspace` and `/api/workspace/*`. This document describes what the code
protects, how it does so, and what the owner must do before go-live.

## What is protected

- The staff workspace reads the Client Register and Engagements Log from
  Notion. It is not public and must never be indexed or cached.
- It is read-only. There is no database write, no email, no automation and no
  client-facing surface in this area.
- Sensitive properties (Tax No, VAT No value, Tax Practitioner Ref, Notes,
  CIPC Documents, Registered Office, fees, hours, invoice numbers) are never
  mapped out of Notion and never rendered. The VAT No property is read only to
  compute the boolean `vatRegistered`; the number itself is discarded.

## How it is protected

1. **Deny by default.** `middleware.ts` intercepts every `/workspace` and
   `/api/workspace/*` request before any page or redirect. Anything that does
   not pass the checks below gets a plain `403 Forbidden`.
2. **Exact host only.** The workspace is served only on `staff.sikatrix.com`.
   The gate rejects `*.vercel.app`, `www.sikatrix.com`, the apex domain and any
   other host even when a valid token is presented, so a copied token cannot
   open the workspace elsewhere.
3. **Cloudflare Access JWT.** `lib/workspace/access-jwt.ts` verifies the
   `Cf-Access-Jwt-Assertion` header: RS256 signature against the team JWKS,
   issuer `https://<CF_ACCESS_TEAM_DOMAIN>`, audience `CF_ACCESS_AUD`, and
   `exp`/`nbf` with 60 s skew. It fails closed if configuration is missing or
   the certs endpoint cannot be reached.
4. **Named staff email allowlist.** After signature validation, the `email`
   claim must be `daniel@sikatrix.com` or `bernice@sikatrix.com` (case
   insensitive). Any other authenticated identity gets a `403` even if
   Cloudflare accepted it. This is defence in depth: the Access application
   also enforces the same named list.
5. **No indexing, no caching.** Successful and denied responses carry
   `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` and
   `Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0`.
   `/workspace` is disallowed in `robots.txt` and excluded from the sitemap.
   `next.config` repeats the noindex/no-store headers.
6. **No public chrome.** Workspace pages live in their own route group with a
   layout that loads no Microsoft Clarity, Google Analytics, Vercel Analytics,
   Speed Insights or WhatsApp float. A test renders the workspace and asserts
   none of those tokens appear.
7. **Read-only Notion boundary.** `lib/workspace/notion.ts` allows only
   `POST /databases/{id}/query`, `POST /data_sources/{id}/query` and
   `GET /pages/{id}` for the two allowlisted data sources. Every other method
   or endpoint throws before any network call. Tests assert that loading the
   workspace issues no write requests.
8. **Sanitised data layer.** `lib/workspace/data.ts` builds output objects
   field by field from an allowlist. Tests feed synthetic rows containing every
   excluded value and assert none of them reaches the sanitised objects or any
   rendered workspace HTML.

## Verification

`npm run check` runs, in order: `tsc --noEmit`, the full `vitest` suite, and
`next build`. It must pass before review.

Relevant test files:

- `tests/workspace-auth.test.ts` — host, token, audience, expiry, email
  allowlist and response headers.
- `tests/workspace-views.test.ts` — every route is gated, and page structure
  rules hold.
- `tests/analytics-isolation.test.ts` — no public trackers in workspace HTML.
- `tests/workspace-data.test.ts` — field allowlist and excluded-value checks.
- `tests/workspace-security.test.ts` — end-to-end: raw rows with secrets are
  loaded read-only and every rendered view leaks none.
- `tests/workspace-notion.test.ts` — read-only Notion client, write refusal.

## Go-live checklist (owner only)

Nothing below has been performed by an agent. Every item changes Cloudflare,
Vercel, DNS, secrets or production state and belongs to Daniel Amoah.

1. **Cloudflare Access application** on the production host
   `staff.sikatrix.com`, path blank (whole host), with an `Allow` policy
   limited to the named staff emails (Daniel and Bernice). No "everyone", no
   domain-wide rule, no service tokens.
2. **Production environment variables** in Vercel (Production scope):
   - `CF_ACCESS_TEAM_DOMAIN` — the team domain, e.g.
     `yourteam.cloudflareaccess.com` (identifier, not a secret).
   - `CF_ACCESS_AUD` — the Application Audience (AUD) tag of the Access app.
   - `NOTION_CLIENT_WORKSPACE_TOKEN` — server-side only. Never expose it to the
     browser, never commit it, never place it in documentation or logs.
   Keep `NOTION_TOKEN` separate; the workspace client does not read it.
3. **DNS** — `staff` CNAME to `cname.vercel-dns.com`, proxied (orange cloud),
   SSL/TLS `Full (strict)`.
4. **Vercel domain** — `staff.sikatrix.com` assigned to the intended branch or
   Production as approved, with the variables above in that environment.
5. **Verify after deploy:**
   - `https://staff.sikatrix.com/workspace` prompts Cloudflare Access, then
     loads for an allowlisted email.
   - A non-allowlisted email is refused.
   - `<branch-preview>.vercel.app/workspace`, `www.sikatrix.com/workspace` and
     `sikatrix.com/workspace` return `403`, including with a copied token.
   - Responses show `x-robots-tag: noindex...` and
     `cache-control: private, no-store...`.
   - `https://www.sikatrix.com/robots.txt` contains `Disallow: /workspace`.
6. **Owner approval** is required before any production deployment or
   publication of this area. Do not deploy, change DNS, change Cloudflare
   Access or set production secrets without explicit approval.

## Rollback

Remove the `staff.sikatrix.com` domain in Vercel, delete the DNS record and
delete the Cloudflare Access application. The public site is unaffected, and
`/workspace` stays a `403` everywhere else.
