import { Star, BadgeCheck, ExternalLink } from "lucide-react";
import { GOOGLE_REVIEWS, GOOGLE_REVIEWS_URL } from "@/lib/google-reviews";

const CREDENTIAL_LINES = [
  "Professional Accountant (SA), SAIPA no. 45969",
  "SARS Tax Practitioner, PR-0104889",
  "IBASA member",
  "Serving clients since 2017",
  "Written fixed-fee quote before work starts",
];

export default function GoogleReviews() {
  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container-page">
        <div className="text-center mb-10">
          <span className="section-label">Google reviews</span>
          <h2 className="section-title mt-2">What our clients say on Google</h2>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="card p-6 lg:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <BadgeCheck size={18} className="text-accent" aria-hidden="true" />
              <h3 className="text-base font-semibold text-neutral-900">Daniel Amoah</h3>
            </div>
            <ul className="space-y-2 text-sm text-neutral-600">
              {CREDENTIAL_LINES.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-6">
            {GOOGLE_REVIEWS.map((r) => (
              <figure key={r.name} className="card p-6 flex flex-col h-full">
                <div className="flex gap-0.5 mb-3" role="img" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} size={14} className="text-accent fill-accent" aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="text-sm text-neutral-700 leading-relaxed flex-1">
                  {r.text}
                </blockquote>
                <figcaption className="mt-4 text-xs text-neutral-500">
                  <span className="block font-semibold text-neutral-900 text-sm">{r.name}</span>
                  Google review, {r.date}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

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
