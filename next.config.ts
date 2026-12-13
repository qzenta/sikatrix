import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  images: {},
  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.google-analytics.com https://www.clarity.ms https://scripts.clarity.ms https://static.cloudflareinsights.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://*.clarity.ms",
      "font-src 'self' https://fonts.gstatic.com",
      "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://region1.google-analytics.com https://va.vercel-analytics.com https://vitals.vercel-insights.com https://*.clarity.ms https://static.cloudflareinsights.com",
      "frame-src https://maps.google.com https://www.google.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ");

    const workspaceHeaders = [
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet" },
      { key: "Cache-Control", value: "private, no-store, no-cache, must-revalidate, max-age=0" },
    ];

    return [
      { source: "/workspace", headers: workspaceHeaders },
      { source: "/workspace/:path*", headers: workspaceHeaders },
      { source: "/api/workspace/:path*", headers: workspaceHeaders },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options",       value: "nosniff" },
          { key: "X-Frame-Options",               value: "SAMEORIGIN" },
          { key: "X-XSS-Protection",              value: "1; mode=block" },
          { key: "Referrer-Policy",               value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy",            value: "camera=(), microphone=(), geolocation=(self), payment=()" },
          { key: "Strict-Transport-Security",     value: "max-age=63072000; includeSubDomains; preload" },
          { key: "Content-Security-Policy",       value: csp },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // ── Bare domain → www (301 permanent, runs before middleware) ─────
      {
        source: "/:path*",
        has: [{ type: "host", value: "sikatrix.com" }],
        destination: "https://www.sikatrix.com/:path*",
        statusCode: 301,
      },

      // ── Legacy WordPress /?p= query URLs ─────────────────────────────
      {
        source: "/",
        has: [{ type: "query", key: "p" }],
        destination: "/resources",
        statusCode: 301,
      },

      // ── Legacy WordPress / cPanel page slugs ──────────────────────────
      { source: "/contact-us", destination: "/contact", statusCode: 301 },
      { source: "/about-us", destination: "/about", statusCode: 301 },
      { source: "/our-services", destination: "/services", statusCode: 301 },
      { source: "/our-services/:slug*", destination: "/services", statusCode: 301 },
      { source: "/blog", destination: "/resources", statusCode: 301 },
      { source: "/blog/:slug*", destination: "/resources", statusCode: 301 },
      { source: "/news", destination: "/resources", statusCode: 301 },
      { source: "/news/:slug*", destination: "/resources", statusCode: 301 },
      { source: "/home", destination: "/", statusCode: 301 },
      { source: "/index", destination: "/", statusCode: 301 },
      { source: "/index.php", destination: "/", statusCode: 301 },
      { source: "/index.html", destination: "/", statusCode: 301 },

      // ── .html / .php suffixed pages ───────────────────────────────────
      { source: "/contact.html", destination: "/contact", statusCode: 301 },
      { source: "/about.html", destination: "/about", statusCode: 301 },
      { source: "/services.html", destination: "/services", statusCode: 301 },
      { source: "/faq.html", destination: "/faq", statusCode: 301 },

      // /feed → resources (middleware handles wp-admin/login/xmlrpc/etc with 410)
      { source: "/feed", destination: "/resources", statusCode: 301 },
      { source: "/feed/:path*", destination: "/resources", statusCode: 301 },

      // ── Legacy WordPress slug variants (with trailing slash) ──────────
      { source: "/about-us/",         destination: "/about",    statusCode: 301 },
      { source: "/contact-us/",       destination: "/contact",  statusCode: 301 },
      { source: "/our-services/",     destination: "/services", statusCode: 301 },
      { source: "/blog/",             destination: "/resources", statusCode: 301 },

      // ── Old service slugs that are still indexed ──────────────────────
      { source: "/faqs",              destination: "/faq",                       statusCode: 301 },
      { source: "/faqs/",             destination: "/faq",                       statusCode: 301 },
      { source: "/faqs/:path*",       destination: "/faq",                       statusCode: 301 },
      { source: "/tax-services",      destination: "/services/tax-services",     statusCode: 301 },
      { source: "/tax-services/",     destination: "/services/tax-services",     statusCode: 301 },
      { source: "/cloud-accounting",  destination: "/services/cloud-accounting", statusCode: 301 },
      { source: "/cloud-accounting/", destination: "/services/cloud-accounting", statusCode: 301 },

      // ── GSC 404 recovery — old Axxess/WordPress service slugs ───────
      { source: "/annual-financial-statements",   destination: "/services/annual-financial-statements", statusCode: 301 },
      { source: "/annual-financial-statements/",  destination: "/services/annual-financial-statements", statusCode: 301 },
      { source: "/annual-financials",             destination: "/services/annual-financial-statements", statusCode: 301 },
      { source: "/annual-financials/",            destination: "/services/annual-financial-statements", statusCode: 301 },
      { source: "/import-export-codes",           destination: "/services/import-export-license",       statusCode: 301 },
      { source: "/import-export-codes/",          destination: "/services/import-export-license",       statusCode: 301 },
      { source: "/bookkeeping-services",          destination: "/services/bookkeeping",                 statusCode: 301 },
      { source: "/bookkeeping-services/",         destination: "/services/bookkeeping",                 statusCode: 301 },
      { source: "/business-permit-support",       destination: "/services/business-permit-support",     statusCode: 301 },
      { source: "/business-permit-support/",      destination: "/services/business-permit-support",     statusCode: 301 },
      { source: "/business-rescue",               destination: "/services",                             statusCode: 301 },
      { source: "/business-rescue/",              destination: "/services",                             statusCode: 301 },

      // ── GSC 404 recovery — old WordPress blog post ──────────────────
      {
        source: "/what-every-startup-in-johannesburg-needs-to-know-about-tax-registration",
        destination: "/resources/registering-a-company-cipc-guide",
        statusCode: 301,
      },
      {
        source: "/what-every-startup-in-johannesburg-needs-to-know-about-tax-registration/",
        destination: "/resources/registering-a-company-cipc-guide",
        statusCode: 301,
      },

      // ── GSC 404 recovery — privacy-policy nested path ───────────────
      { source: "/privacy-policy/terms-of-use",  destination: "/terms", statusCode: 301 },
      { source: "/privacy-policy/terms-of-use/", destination: "/terms", statusCode: 301 },
      { source: "/privacy",                      destination: "/privacy-policy", statusCode: 301 },
      { source: "/privacy/",                     destination: "/privacy-policy", statusCode: 301 },

      // ── GSC 404 recovery — old location slugs (accountant-in-*) ─────
      { source: "/locations/accountant-in-randburg",     destination: "/locations/randburg",    statusCode: 301 },
      { source: "/locations/accountant-in-randburg/",    destination: "/locations/randburg",    statusCode: 301 },
      { source: "/locations/accountant-in-vereeniging",  destination: "/locations/vereeniging", statusCode: 301 },
      { source: "/locations/accountant-in-vereeniging/", destination: "/locations/vereeniging", statusCode: 301 },
      { source: "/locations/accountant-in-sandton",      destination: "/locations/sandton",     statusCode: 301 },
      { source: "/locations/accountant-in-sandton/",     destination: "/locations/sandton",     statusCode: 301 },
      { source: "/locations/accountant-in-pretoria",     destination: "/locations",             statusCode: 301 },
      { source: "/locations/accountant-in-pretoria/",    destination: "/locations",             statusCode: 301 },
      { source: "/locations/accountant-in-germiston",     destination: "/locations/germiston",   statusCode: 301 },
      { source: "/locations/accountant-in-germiston/",    destination: "/locations/germiston",   statusCode: 301 },
      { source: "/locations/accountant-in-boksburg",      destination: "/locations/boksburg",    statusCode: 301 },
      { source: "/locations/accountant-in-boksburg/",     destination: "/locations/boksburg",    statusCode: 301 },
      { source: "/locations/accountant-in-midrand",       destination: "/locations/midrand",     statusCode: 301 },
      { source: "/locations/accountant-in-midrand/",      destination: "/locations/midrand",     statusCode: 301 },
      { source: "/locations/accountant-in-alberton",      destination: "/locations/alberton",    statusCode: 301 },
      { source: "/locations/accountant-in-alberton/",     destination: "/locations/alberton",    statusCode: 301 },
      { source: "/locations/accountant-in-johannesburg",  destination: "/locations/johannesburg", statusCode: 301 },
      { source: "/locations/accountant-in-johannesburg/", destination: "/locations/johannesburg", statusCode: 301 },

      // ── GSC 404 recovery — typo variant + legacy category archive ──
      { source: "/anual-financials",  destination: "/services/annual-financial-statements", statusCode: 301 },
      { source: "/anual-financials/", destination: "/services/annual-financial-statements", statusCode: 301 },
      { source: "/category/smes",     destination: "/industries/smes-growing-businesses",    statusCode: 301 },
      { source: "/category/smes/",    destination: "/industries/smes-growing-businesses",    statusCode: 301 },

      // ── Doubled privacy-policy path ───────────────────────────────────
      { source: "/privacy-policy/privacy-policy", destination: "/privacy-policy", statusCode: 301 },
      { source: "/privacy-policy/privacy-policy/", destination: "/privacy-policy", statusCode: 301 },

      // ── Old static HTML pages still indexed under www ─────────────────
      { source: "/services3.html",    destination: "/services", statusCode: 301 },
      { source: "/services4.html",    destination: "/services", statusCode: 301 },
      { source: "/services5.html",    destination: "/services", statusCode: 301 },
      { source: "/services6.html",    destination: "/services", statusCode: 301 },
      { source: "/careers.html",      destination: "/contact",  statusCode: 301 },

      // ── Trailing-slash canonicalisation (catch-all, keep last) ───────
      // Next's automatic trailing-slash 308 runs before these rules, which
      // turned /about-us/ into a 308 -> 301 chain. Skip that and redirect
      // directly to the non-slash URL in a single 301.
      { source: "/:path+/", destination: "/:path+", statusCode: 301 },
    ];
  },
};

export default nextConfig;
