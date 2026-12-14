# Production go-live evidence: SIK-GOV-2026-12-14-01

- Environment: Production. staff.sikatrix.com attached to Vercel Production (switched 14 Dec 2026 15:31 SAST), Production deployment dpl_G3hkC8mzECh2AqLx1upzJiHiwKHR from master 478a6f8.
- Performed by: Daniel Amoah (browser checks, private window). Verified and recorded by: Claude (from Daniel's screenshots, Vercel API and repo).
- Date: 14 December 2026.

## 2.1 Staff access
| Check | Result | When | Evidence |
|---|---|---|---|
| Bernice OTP login and workspace access | PASS (on staging host, before switch) | 14 Dec 15:03 | Screenshot |
| Bernice OTP login on Production | PASS | 14 Dec 15:47 | Screenshot of staff.sikatrix.com/workspace Summary sent by Daniel as Bernice's login |

## 2.2 Owner checklist (docs/workspace-security.md)
| Item | State | Evidence |
|---|---|---|
| 1. Cloudflare Access app on staff.sikatrix.com, allow Daniel and Bernice only | Done 13 Dec | Setup log |
| 2. CF_ACCESS_TEAM_DOMAIN, CF_ACCESS_AUD, NOTION_CLIENT_WORKSPACE_TOKEN in Production scope | Done by owner 14 Dec | Owner confirmation; Daniel login on Production works |
| 3. DNS "staff" proxied, SSL Full (strict) | Done by owner | Owner confirmation |
| 4. staff.sikatrix.com assigned to Production | Done 15:31 | Vercel API (gitBranch null) |
| 5. Verify after deploy | See 2.3 | |

## 2.3 Production smoke tests
| Test | Required | Result | How |
|---|---|---|---|
| Authorised Daniel access | PASS | PASS | Login on staff.sikatrix.com/workspace, Summary loaded, 15:44 |
| Authorised Bernice access | PASS | PASS | Production login screenshot 15:47 (staging PASS 15:03) |
| Unauthorised access | DENIED | DENIED | nerkke@gmail.com: no PIN delivered, so no login possible, 15:44 |
| Missing authentication token | DENIED | DENIED | Cloudflare login wall on staff host; automated tests (PR 62, tests/workspace-auth.test.ts) |
| Invalid authentication token | DENIED | DENIED | Automated tests (PR 62) |
| Expired authentication token | DENIED | DENIED | Automated tests (PR 62) |
| Direct Vercel URL access | DENIED | DENIED | sikatrix.vercel.app/workspace returned Forbidden, 15:44 |
| Public website /workspace access | DENIED | DENIED | sikatrix.com/workspace returned Forbidden, 15:44 |
| Private response caching | no-store | ENFORCED | Automated tests (PR 62) assert Cache-Control private, no-store |
| Search engine indexing | noindex | ENFORCED | Automated tests assert X-Robots-Tag noindex; www.sikatrix.com/robots.txt contains Disallow: /workspace (screenshot 15:47) |
| Sensitive information exposure | NONE | NONE | Automated tests (PR 62, workspace-security and workspace-data tests) |
| Unauthorised Notion writes | NONE | NONE | Read-only integration; automated tests assert no write requests |

Automated suite: PR 62 merged 14 Dec, 196 tests pass, npm run check clean, same code as the Production deployment.

## Notes
- Summary shows 59 Prospects; Notion shows 60. Not a security item. Cause under investigation (not duplicate names, not blank names).

## Result
All Section 2 conditions evidenced on 14 Dec 2026 15:47 SAST. Production go-live complete under SIK-GOV-2026-12-14-01; no second approval required.
