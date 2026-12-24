import { Star, ExternalLink } from "lucide-react";
import MotionToggle from "@/components/ui/MotionToggle";
import { GOOGLE_REVIEWS, GOOGLE_REVIEWS_URL } from "@/lib/google-reviews";

function ReviewList({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div className={`flex gap-4 pr-4${duplicate ? " reviews-dup" : ""}`} aria-hidden={duplicate ? "true" : undefined}>
      {GOOGLE_REVIEWS.map((r) => (
        <figure key={r.name} className="bg-white rounded-xl border-2 border-brand p-4 flex flex-col h-full w-72 flex-shrink-0">
          <div className="flex gap-0.5 mb-2" role="img" aria-label={`${r.rating} out of 5 stars`}>
            {Array.from({ length: r.rating }).map((_, i) => (
              <Star key={i} size={12} className="text-accent fill-accent" aria-hidden="true" />
            ))}
          </div>
          <blockquote className="text-xs text-neutral-700 leading-snug flex-1">{r.text}</blockquote>
          <figcaption className="mt-2 text-[11px] text-neutral-500">
            <span className="block font-semibold text-neutral-900 text-xs">{r.name}</span>
            Google review, {r.date}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export default function GoogleReviews() {
  return (
    <section className="py-10 md:py-12 bg-white">
      <div className="container-page">
        <div className="text-center mb-6">
          <span className="section-label">Google reviews</span>
          <h2 className="section-title mt-2">What our clients say on Google</h2>
        </div>
      </div>

      <MotionToggle name="reviews">
        <div className="reviews-marquee overflow-hidden">
          <div className="reviews-track flex w-max">
            <ReviewList />
            <ReviewList duplicate />
          </div>
        </div>
      </MotionToggle>

      <div className="container-page">
        <div className="text-center mt-5">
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
