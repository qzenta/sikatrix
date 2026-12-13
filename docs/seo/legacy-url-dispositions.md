# Legacy WordPress-era URL dispositions

Reference: SIK-WEB-SPRINT-2026-12-13-01, PR 3.
Scope: obsolete WordPress-era URLs still indexed or previously returning 404.

This document records the intended disposition of every known legacy URL so the
behaviour can be reviewed without reading configuration code. The automated
suite `tests/legacy-redirects.test.ts` enforces that every redirect source and
every removed WordPress path below stays documented here.

## Method and evidence

- `next.config.ts`: existing redirect rules, originally added from Search
  Console 404 reports (commits c68932d, 9a2a561, 21cd243, 7ee620d).
- `middleware.ts` / `lib/wp-dead-paths.ts`: WordPress infrastructure endpoints
  that are permanently removed.
- `app/robots.ts`: legacy query-string patterns already treated as non-canonical.
- Live site inspection of the current route set (`app/**`) to confirm that each
  redirect destination is a real page or a real dynamic slug.

No Search Console API access was used. This is an implementation audit, not a
confirmation that Google has removed any URL. See "Indexing versus
implementation" below.

## Disposition types

- 301: permanent redirect to the closest relevant page. Implemented with
  `statusCode: 301` in `next.config.ts`.
- 410: permanently removed. The content no longer exists and has no meaningful
  replacement. Implemented in middleware.
- robots disallow plus canonical handling: legacy query-string variants that are
  not separate pages. See the query section.

## 301 redirects: legacy page slugs

| Legacy URL | Destination | Rationale |
| --- | --- | --- |
| `/contact-us` `/contact-us/` | `/contact` | Old contact page |
| `/about-us` `/about-us/` | `/about` | Old about page |
| `/our-services` `/our-services/` `/our-services/:slug*` | `/services` | Old services hub and children |
| `/blog` `/blog/` `/blog/:slug*` | `/resources` | Old blog index and posts now live under resources |
| `/news` `/news/:slug*` | `/resources` | Old news archive |
| `/home` `/index` `/index.php` `/index.html` | `/` | Old site entry points |
| `/contact.html` | `/contact` | Old static HTML page |
| `/about.html` | `/about` | Old static HTML page |
| `/services.html` `/services3.html` `/services4.html` `/services5.html` `/services6.html` | `/services` | Old static HTML services pages |
| `/faq.html` `/faqs` `/faqs/` `/faqs/:path*` | `/faq` | Old FAQ paths |
| `/feed` `/feed/:path*` | `/resources` | Old RSS feed surface, articles live under resources |
| `/careers.html` | `/contact` | No careers page exists, contact is the enquiry route |

## 301 redirects: old service slugs

| Legacy URL | Destination | Rationale |
| --- | --- | --- |
| `/tax-services` `/tax-services/` | `/services/tax-services` | Exact service equivalent |
| `/cloud-accounting` `/cloud-accounting/` | `/services/cloud-accounting` | Exact service equivalent |
| `/annual-financial-statements` `/annual-financial-statements/` | `/services/annual-financial-statements` | Exact service equivalent |
| `/annual-financials` `/annual-financials/` | `/services/annual-financial-statements` | Short variant of the same service |
| `/anual-financials` `/anual-financials/` | `/services/annual-financial-statements` | Known typo variant |
| `/import-export-codes` `/import-export-codes/` | `/services/import-export-license` | Same service, renamed slug |
| `/bookkeeping-services` `/bookkeeping-services/` | `/services/bookkeeping` | Same service, renamed slug |
| `/business-permit-support` `/business-permit-support/` | `/services/business-permit-support` | Exact service equivalent |
| `/business-rescue` `/business-rescue/` | `/services` | No dedicated page exists, services hub is the closest relevant page |

## 301 redirects: old content, legal, and location URLs

| Legacy URL | Destination | Rationale |
| --- | --- | --- |
| `/what-every-startup-in-johannesburg-needs-to-know-about-tax-registration` `/what-every-startup-in-johannesburg-needs-to-know-about-tax-registration/` | `/resources/registering-a-company-cipc-guide` | Closest surviving article on the same topic |
| `/privacy-policy/terms-of-use` `/privacy-policy/terms-of-use/` | `/terms` | Old terms page, dedicated terms page now exists |
| `/privacy` `/privacy/` | `/privacy-policy` | Short variant of the privacy page |
| `/privacy-policy/privacy-policy` `/privacy-policy/privacy-policy/` | `/privacy-policy` | Doubled path variant |
| `/locations/accountant-in-randburg` `/locations/accountant-in-randburg/` | `/locations/randburg` | Matching location page |
| `/locations/accountant-in-vereeniging` `/locations/accountant-in-vereeniging/` | `/locations/vereeniging` | Matching location page |
| `/locations/accountant-in-sandton` `/locations/accountant-in-sandton/` | `/locations/sandton` | Matching location page |
| `/locations/accountant-in-germiston` `/locations/accountant-in-germiston/` | `/locations/germiston` | Matching location page |
| `/locations/accountant-in-boksburg` `/locations/accountant-in-boksburg/` | `/locations/boksburg` | Matching location page |
| `/locations/accountant-in-midrand` `/locations/accountant-in-midrand/` | `/locations/midrand` | Matching location page |
| `/locations/accountant-in-alberton` `/locations/accountant-in-alberton/` | `/locations/alberton` | Matching location page |
| `/locations/accountant-in-johannesburg` `/locations/accountant-in-johannesburg/` | `/locations/johannesburg` | Matching location page |
| `/locations/accountant-in-pretoria` `/locations/accountant-in-pretoria/` | `/locations` | No Pretoria location page, locations hub is the closest relevant page |
| `/category/smes` `/category/smes/` | `/industries/smes-growing-businesses` | Old category archive maps to the SME industry page |

## Host and query-string variants

| Legacy URL | Disposition | Rationale |
| --- | --- | --- |
| `/:path*` on host `sikatrix.com` | 301 to `https://www.sikatrix.com/:path*` | Canonical host is the www domain |
| `/?p=` | 301 to `/resources` | Old WordPress single-post query. Resources is the article archive; this also avoids a self-redirect to `/` that could loop if the query string is forwarded |
| `/?page_id=` `/?cat=` `/?tag=` `/?s=` | robots disallow, served as `/` | Legacy WordPress query variants. They are not distinct pages and are excluded in `app/robots.ts`. They are not redirected because no reliable per-ID mapping exists without Search Console data |

## Trailing-slash canonicalisation

| Legacy URL | Disposition | Rationale |
| --- | --- | --- |
| `/:path+/` | 301 to `/:path+` | Canonicalise trailing slashes in one hop. `skipTrailingSlashRedirect` is enabled and this rule is last, so explicit legacy slash variants such as `/about-us/` reach their target in a single 301 instead of a 308 then 301 chain |

## 410 permanent removals: WordPress infrastructure

These paths are handled by `lib/wp-dead-paths.ts` and return HTTP 410. The
content is WordPress runtime infrastructure, not site content, so there is no
replacement.

Prefixes:

- `/wp-admin`
- `/wp-content`
- `/wp-includes`
- `/wp-json`

Exact paths:

- `/wp-login.php`
- `/wp-register.php`
- `/xmlrpc.php`
- `/wp-cron.php`
- `/wp-config.php`
- `/wp-settings.php`
- `/wp-load.php`
- `/wp-signup.php`
- `/wp-activate.php`
- `/wp-comments-post.php`
- `/wp-trackback.php`
- `/readme.html`
- `/license.txt`

## Sitemap and canonical handling

- `app/sitemap.ts` is generated from the live route data only: static pages,
  services, industries, locations, blog posts, and resource categories. No
  legacy source path is included.
- Every indexable page declares a self-referential canonical on
  `https://www.sikatrix.com`. Legal pages (`/privacy-policy`, `/terms`,
  `/cookie-policy`, `/popia`) are intentionally `noindex` and are not treated
  as search landing pages.
- Redirect destinations are real routes and are covered by the sitemap where
  indexable.

## Indexing versus implementation

Deploying a 301 or 410 does not by itself remove a URL from Google's index.
Search engines re-crawl and then drop or replace URLs on their own schedule.
This PR only changes the site's response behaviour. Deindexing must be verified
in Search Console after deployment.

## Verification list for Google Search Console

After this change is deployed, use the owner's Search Console property for
`https://www.sikatrix.com`:

1. Open Indexing > Pages and review the "Not indexed" list for the legacy
   patterns above.
2. For each 301 source, use URL Inspection on the old URL. Confirm:
   - Page fetch shows the expected 301 and the correct target URL.
   - The Google-selected canonical of the target is the target URL itself.
3. For each 410 source (WordPress infrastructure), use URL Inspection and
   confirm the response is 410 Gone and that the URL drops from the index over
   time.
4. Open Indexing > Sitemaps and confirm `sitemap.xml` is fetched successfully
   and reports no legacy URLs.
5. Re-check the "Not found (404)" report after 4 to 6 weeks. There should be no
   new 404s from the patterns above. Any remaining legacy 404 that is not
   already handled here should be reported before adding a redirect.
6. Spot-check that the apex domain and `www` both resolve to the canonical www
   URLs with a single permanent redirect and no chain.
7. Confirm the redirected target pages remain indexable (legal pages excepted)
   and are not blocked by robots.

Report the outcome of steps 1 to 7 in the sprint issue. Do not claim a URL has
been deindexed until Search Console shows it removed.
