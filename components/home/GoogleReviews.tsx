import { Star, ExternalLink, Quote } from "lucide-react";
import MotionToggle from "@/components/ui/MotionToggle";
import { GOOGLE_REVIEWS, GOOGLE_REVIEWS_URL, type GoogleReview } from "@/lib/google-reviews";

/** Below this many characters a review can't fill a card, so two share a column. */
const SHORT = 110;
/** Longer reviews are set smaller, so every card comes out about as full as the next. */
function textSize(length: number): string {
  if (length < 170) return "text-xl leading-snug";
  return length > 200 ? "text-base leading-snug" : "text-lg leading-snug";
}

/** One review to a column, except short ones, which are stacked in pairs. */
function toColumns(reviews: GoogleReview[]): GoogleReview[][] {
  const columns = reviews.filter((r) => r.text.length >= SHORT).map((r) => [r]);
  const short = reviews.filter((r) => r.text.length < SHORT);
  for (let i = 0; i < short.length; i += 2) {
    // Spread the pairs through the strip: after the 2nd column, the 4th, and so on
    columns.splice(Math.min(i + 2 + i / 2, columns.length), 0, short.slice(i, i + 2));
  }
  return columns;
}

const COLUMNS = toColumns(GOOGLE_REVIEWS);

function ReviewCard({ review: r, paired }: { review: GoogleReview; paired: boolean }) {
  const size = paired ? "text-sm leading-relaxed" : textSize(r.text.length);
  return (
    <figure className="relative flex flex-1 flex-col overflow-hidden rounded-xl border border-brand/20 bg-white p-4 shadow-card">
      <figcaption className="mb-2.5 flex items-center gap-3 text-xs text-neutral-600">
        <span aria-hidden="true" className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
          {r.name.charAt(0)}
        </span>
        <span>
          <span className="block text-sm font-semibold text-neutral-900">{r.name}</span>
          Google review, {r.date}
        </span>
      </figcaption>
      <div className="mb-1.5 flex gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
        {Array.from({ length: r.rating }).map((_, i) => (
          <Star key={i} size={14} className="text-accent fill-accent" aria-hidden="true" />
        ))}
      </div>
      <blockquote className={`relative z-10 text-neutral-700 ${size}`}>{r.text}</blockquote>
      {!paired && (
        <Quote size={64} aria-hidden="true" className="absolute -bottom-3 right-2 rotate-180 fill-brand-50 text-brand-50" />
      )}
    </figure>
  );
}

function ReviewList({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div className={`flex gap-4 pr-4${duplicate ? " reviews-dup" : ""}`} aria-hidden={duplicate ? "true" : undefined}>
      {COLUMNS.map((column) => (
        <div key={column[0].name} className="flex w-72 flex-shrink-0 flex-col gap-3">
          {column.map((r) => (
            <ReviewCard key={r.name} review={r} paired={column.length > 1} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function GoogleReviews() {
  return (
    <section className="py-10 md:py-12 bg-brand-tint">
      <div className="container-page">
        <div className="text-center mb-6">
          <span className="section-label">Google reviews</span>
          <h2 className="section-title mt-2">What our clients say on Google</h2>
        </div>
      </div>

      <MotionToggle
        name="reviews"
        beside={
          <a
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            Read all our Google reviews <ExternalLink size={13} aria-hidden="true" />
          </a>
        }
      >
        <div className="reviews-marquee overflow-hidden">
          <div className="reviews-track flex w-max">
            <ReviewList />
            <ReviewList duplicate />
          </div>
        </div>
      </MotionToggle>
    </section>
  );
}
