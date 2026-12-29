import type { MetadataRoute } from "next";
import { SITE, SERVICES, LOCATIONS, INDUSTRIES } from "@/lib/site";
import { getAllPosts, TOPIC_CLUSTERS } from "@/lib/blog";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: base,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${base}/about`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/services`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/industries`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/locations`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/resources`,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${base}/pricing`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/tools/tax-calculator`,
      changeFrequency: "yearly",
      priority: 0.9,
    },
    {
      url: `${base}/tools/vat-calculator`,
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: `${base}/tools/vat201-checker`,
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: `${base}/ai-visibility-audit`,
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: `${base}/tools/provisional-tax-estimator`,
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: `${base}/tools/sars-compliance-calendar`,
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: `${base}/tools/client-deadline-calendar`,
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: `${base}/tools/business-startup-checklist`,
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: `${base}/tools/vat201-bulk-checker`,
      changeFrequency: "yearly",
      priority: 0.7,
    },
    {
      url: `${base}/tools`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${base}/resources/podcast`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${base}/contact`,
      changeFrequency: "yearly",
      priority: 0.8,
    },
    {
      url: `${base}/faq`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const servicePages: MetadataRoute.Sitemap = SERVICES.map((s) => ({
    url: `${base}/services/${s.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const industryPages: MetadataRoute.Sitemap = INDUSTRIES.map((i) => ({
    url: `${base}/industries/${i.slug}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const locationPages: MetadataRoute.Sitemap = LOCATIONS.map((l) => ({
    url: `${base}/locations/${l.slug}`,
    changeFrequency: "monthly",
    priority: l.isHQ ? 0.9 : 0.8,
  }));

  const posts = getAllPosts();

  const resourcePages: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${base}/resources/${p.slug}`,
    lastModified: new Date(p.updatedDate ?? p.publishDate),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  const categoryPages: MetadataRoute.Sitemap = Object.keys(TOPIC_CLUSTERS).map((slug) => ({
    url: `${base}/resources/category/${slug}`,
    changeFrequency: "monthly",
    priority: 0.4,
  }));

  return [...staticPages, ...servicePages, ...industryPages, ...locationPages, ...resourcePages, ...categoryPages];
}
