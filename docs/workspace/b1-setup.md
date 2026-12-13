# Staff Workspace, PR B1: owner setup steps

Governance ruling: SIK-GOV-2026-12-13-02. Scope of B1: authentication and security architecture only. No Notion data is read.

**Nothing in this document has been done by an agent.** Every step below changes Cloudflare or Vercel settings, DNS or secrets, and belongs to the owner (Daniel Amoah).

## What the code does

- `/workspace` and `/api/workspace/*` are deny-by-default. `middleware.ts` returns **403** unless the request carries a valid Cloudflare Access JWT in the `Cf-Access-Jwt-Assertion` header.
- Validation (`lib/workspace/access-jwt.ts`): RS256 signature checked against the team's public keys at `https://<CF_ACCESS_TEAM_DOMAIN>/cdn-cgi/access/certs`, issuer must be `https://<CF_ACCESS_TEAM_DOMAIN>`, audience must contain `CF_ACCESS_AUD`, token must be unexpired. Anything else is a 403.
- It fails closed: if either env var is missing or the certs endpoint cannot be reached, every request to these routes is a 403.
- The check runs on **every host**, including `*.vercel.app`, `www.sikatrix.com` and `sikatrix.com`. Those hosts cannot produce a valid Access token, so they are always blocked. Only the Access-protected staff host works.
- Responses carry `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` and `Cache-Control: private, no-store`. `/workspace` is disallowed in `robots.txt` and is not in the sitemap.
- `NOTION_CLIENT_WORKSPACE_TOKEN` and `NOTION_TOKEN` are not read anywhere in this PR (a test enforces this for the B1 files).

## Environment variables

| Name | Value | Scope |
|---|---|---|
| `CF_ACCESS_TEAM_DOMAIN` | your team domain, e.g. `yourteam.cloudflareaccess.com` (no path) | Preview (and Production only if later approved) |
| `CF_ACCESS_AUD` | the Application Audience (AUD) tag of the Access app (step 2) | Preview (and Production only if later approved) |

These are identifiers, not secrets, but set them in Vercel project settings rather than in Git. Do not add them to the repo.

## Step 1: Cloudflare Zero Trust team

1. Cloudflare dashboard, Zero Trust. If no team exists, create one and note the team domain (`<name>.cloudflareaccess.com`). The free plan is enough for a small staff list. Confirm that before accepting any paid plan.
2. Settings, Authentication: keep **One-time PIN** enabled (email codes), or add Google if preferred.

## Step 2: Access application for staff.sikatrix.com

1. Zero Trust, Access, Applications, Add an application, **Self-hosted**.
2. Application name: `Sikatrix staff workspace`. Domain: `staff.sikatrix.com`. Path: leave blank so the whole host is protected.
3. Session duration: 8 hours (suggested).
4. Add a policy: name `Staff email allowlist`, action **Allow**, include rule **Emails** with the named staff addresses only. No "everyone", no domain-wide rule, no service tokens for B1.
5. Save. Open the application, Overview, and copy the **Application Audience (AUD) Tag**. This is `CF_ACCESS_AUD`.

## Step 3: DNS (Cloudflare, sikatrix.com zone)

1. DNS, add a record: type **CNAME**, name `staff`, target `cname.vercel-dns.com`, **Proxied (orange cloud) ON**. Access only protects traffic that goes through the Cloudflare proxy.
2. If Vercel shows a different CNAME target for the domain in step 4, use the one Vercel shows.
3. SSL/TLS mode must be **Full (strict)**.

## Step 4: Vercel domain, preview branch only

1. Vercel project, Settings, Domains, Add `staff.sikatrix.com`.
2. Under that domain choose **Connect to a Git branch** and select `feat/workspace-b1-auth` (the preview branch). Do **not** assign it to Production.
3. Settings, Environment Variables: add `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD` for the **Preview** environment.
4. Do not add `NOTION_CLIENT_WORKSPACE_TOKEN` yet. It is for a later PR and will be Preview-only. Do not change `NOTION_TOKEN`.
5. Redeploy the branch so the variables apply.

## Step 5: Verify (after the PR is merged to the preview branch or deployed from it)

| Test | Expected |
|---|---|
| Open `https://staff.sikatrix.com/workspace` in a private window | Cloudflare Access login, then after an allowlisted email: "Staff workspace" page |
| Sign in with an email not on the allowlist | Blocked by Cloudflare |
| `curl -i https://<branch-preview>.vercel.app/workspace` | `403 Forbidden` |
| `curl -i https://www.sikatrix.com/workspace` | `403 Forbidden` |
| `curl -i https://staff.sikatrix.com/workspace` without logging in | Redirect to Cloudflare Access login (not the page) |
| Response headers on the page | `x-robots-tag: noindex...`, `cache-control: private, no-store...` |
| `https://www.sikatrix.com/robots.txt` | contains `Disallow: /workspace` |

## Rollback

Remove the `staff.sikatrix.com` domain in Vercel, delete the DNS record, and delete the Access application. The public site is unaffected, and `/workspace` stays a 403 everywhere else.

## Not in B1

Notion integration, Client Register, Engagements Log, Production deployment of the workspace, and any write path. These need separate approval.
