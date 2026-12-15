import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

const DISALLOW = [
  "/api/",
  "/workspace",
  "/wp-admin/",
  "/wp-content/",
  "/wp-includes/",
  "/wp-login.php",
  "/wp-register.php",
  "/xmlrpc.php",
  "/feed",
  "/?p=",
  "/?page_id=",
  "/?cat=",
  "/?tag=",
  "/?s=",
];

export default function robots(): MetadataRoute.Robots {
  const rules: MetadataRoute.Robots["rules"] = [
    {
      userAgent: "*",
      allow: "/",
      disallow: DISALLOW,
    },
    {
      userAgent: "OAI-SearchBot",
      allow: "/",
      disallow: DISALLOW,
    },
    {
      userAgent: "GPTBot",
      disallow: "/",
    },
  ];

  return {
    rules,
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
