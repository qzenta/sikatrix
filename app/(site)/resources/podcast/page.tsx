import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Headphones, Clock } from "lucide-react";
import GuideCards from "@/components/blog/GuideCards";
import CTABlock from "@/components/shared/CTABlock";
import PageHero from "@/components/shared/PageHero";
import { getLatestPosts, getPostBySlug } from "@/lib/blog";
import { getAllEpisodes, isEpisodePublished } from "@/lib/podcast";
import { SITE } from "@/lib/site";
import { buildBreadcrumbSchema } from "@/lib/metadata";

export const metadata: Metadata = {
  title: { absolute: "Sikatrix Resources Podcast | Sikatrix Business Accountants" },
  description:
    "Audio briefings on SARS compliance, tax, and bookkeeping for South African SMEs — expanding on Sikatrix's written Resources articles.",
  alternates: {
    canonical: `${SITE.url}/resources/podcast`,
    types: { "application/rss+xml": `${SITE.url}/resources/podcast/feed.xml` },
  },
};

export default function PodcastIndexPage() {
  const episodes = getAllEpisodes();
  const anyUnpublished = episodes.some((ep) => !isEpisodePublished(ep));
  // Each episode's own source articles first, then the newest guides, three in all
  const articles = [...new Set([...episodes.flatMap((ep) => ep.sourceArticles), ...getLatestPosts(3).map((p) => p.slug)])]
    .map((slug) => getPostBySlug(slug))
    .filter((p): p is NonNullable<typeof p> => p !== null)
    .slice(0, 3);
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: SITE.url },
    { name: "Resources", url: `${SITE.url}/resources` },
    { name: "Podcast", url: `${SITE.url}/resources/podcast` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* MEDIA-001: banner derives from publishDate — see isEpisodePublished */}
      {anyUnpublished && (
        <div className="bg-amber-50 border-b border-amber-200 py-2">
          <div className="container-page text-center text-2xs font-semibold text-amber-800 uppercase tracking-wide">
            Internal preview — not published (MEDIA-001)
          </div>
        </div>
      )}

      <PageHero
        label="Podcast"
        title="Sikatrix Resources"
        subtitle="Short, practical audio briefings from Sikatrix Business Accountants on SARS compliance, tax, and bookkeeping for South African SMEs."
        crumbs={[{ label: "Resources", href: "/resources" }, { label: "Podcast" }]}
      />

      <section className="border-t border-neutral-200 bg-brand-tint py-10 md:py-14">
        <div className="container-page">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="section-title">Episodes</h2>
            <a
              href="/resources/podcast/feed.xml"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19 7.38 20 6.18 20 5 20 4 19 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27zm0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93z" />
              </svg>
              Subscribe via RSS
            </a>
          </div>
          {episodes.length === 0 ? (
            <p className="text-sm text-neutral-600">No episodes yet.</p>
          ) : (
            <div className="space-y-5">
              {episodes.map((ep) => (
                <Link
                  key={ep.slug}
                  href={`/resources/podcast/${ep.slug}`}
                  className="card p-5 sm:p-7 grid grid-cols-[5rem_minmax(0,1fr)] sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:grid-rows-[auto_1fr] gap-x-4 gap-y-3 sm:gap-x-7 sm:gap-y-2 items-start hover:border-brand/30 transition-colors group"
                >
                  <div className="w-20 h-20 sm:w-40 sm:h-40 rounded-lg overflow-hidden bg-brand-50 relative sm:row-span-2">
                    {ep.featuredImage && (
                      <Image
                        src={ep.featuredImage}
                        alt={ep.featuredImageAlt || ep.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 80px, 160px"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 text-2xs font-semibold uppercase tracking-widest text-accent-ink mb-1.5">
                      <Headphones size={12} /> Episode {ep.episodeNumber}
                    </span>
                    <h3 className="text-base sm:text-xl font-semibold text-neutral-900 group-hover:text-brand transition-colors leading-snug">
                      {ep.title}
                    </h3>
                  </div>
                  <ArrowRight size={15} className="hidden sm:block sm:row-span-2 text-brand mt-1" />
                  <div className="col-span-2 sm:col-span-1 sm:col-start-2">
                    <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-3">
                      {ep.description}
                    </p>
                    <span className="inline-flex items-center gap-1 text-2xs text-neutral-600">
                      <Clock size={12} /> {ep.duration}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {articles.length > 0 && (
        <section className="border-t border-neutral-200 bg-brand-tint py-10 md:py-14">
          <div className="container-page">
            <span className="section-label">Related Reading</span>
            <h2 className="section-title mt-2 mb-7">Read the articles behind the episodes</h2>
            <GuideCards posts={articles} />
          </div>
        </section>
      )}

      <section className="border-t border-neutral-200 bg-brand-tint py-10 md:py-14">
        <div className="container-page">
          <CTABlock />
        </div>
      </section>
    </>
  );
}
