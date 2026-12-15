import { Star, ExternalLink } from "lucide-react";
import { GOOGLE_REVIEWS, GOOGLE_REVIEWS_URL } from "@/lib/google-reviews";

function ReviewList({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div className={`flex gap-6 pr-6${duplicate ? " reviews-dup" : ""}`} aria-hidden={duplicate ? "true" : undefined}>
      {GOOGLE_REVIEWS.map((r) => (
        <figure key={r.name} className="card p-6 flex flex-col h-full w-80 flex-shrink-0">
          <div className="flex gap-0.5 mb-3" role="img" aria-label={`${r.rating} out of 5 stars`}>
            {Array.from({ length: r.rating }).map((_, i) => (
              <Star key={i} size={14} className="text-accent fill-accent" aria-hidden="true" />
            ))}
          </div>
          <blockquote className="text-sm text-neutral-700 leading-relaxed flex-1">{r.text}</blockquote>
          <figcaption className="mt-4 text-xs text-neutral-500">
            <span className="block font-semibold text-neutral-900 text-sm">{r.name}</span>
            Google review, {r.date}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export default function GoogleReviews() {
  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container-page">
        <div className="text-center mb-10">
          <span className="section-label">Google reviews</span>
          <h2 className="section-title mt-2">What our clients say on Google</h2>
        </div>
      </div>

      <div className="reviews-marquee overflow-hidden">
        <div className="reviews-track flex w-max">
          <ReviewList />
          <ReviewList duplicate />
        </div>
      </div>

      <div className="container-page">
        <div className="text-center mt-8">
          <a
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
          >
            Read all our Google reviews <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
