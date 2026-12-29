"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone, ChevronLeft, ChevronRight, CheckCircle } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import DeadlineChart from "@/components/home/DeadlineChart";
import { SITE } from "@/lib/site";

type Cta = {
  label: string;
  href: string;
  kind: "link" | "phone";
};

type HeroSlide = {
  pillar: string;
  eyebrow: string;
  heading: string;
  highlight: string;
  body: string;
  points: string[];
  /** Leave the photo out and the panel shows the deadline chart. */
  photo?: { src: string; alt: string; position: string };
  panelNote: string;
  secondaryCta: Cta;
};

const STAT_BACKS = [
  "Founder Daniel Amoah, SARS-registered tax practitioner",
  "Since 2017, serving clients across Gauteng",
  "Tax, Payroll, Cloud Accounting, Compliance",
  "QuickBooks, Xero, Sage, anytime, anywhere",
];

const SLIDES: HeroSlide[] = [
  {
    pillar: "Local advisory",
    eyebrow: "Alberton · Johannesburg · Gauteng",
    heading: "The accountant",
    highlight: "Alberton calls first",
    body: "Led by Daniel Amoah, SAIPA-registered Professional Accountant (SA) and SARS Tax Practitioner. Since 2017, we have helped Gauteng businesses with fixed-fee quotes, same-day responses and no year-end surprises.",
    points: ["Fixed-fee quotes upfront", "Same-day responses"],
    photo: {
      src: "/photos/home/hero-slide-1.jpg",
      alt: "Black businesswoman presenting financial results to colleagues",
      position: "center 28%",
    },
    panelNote: "Local advisory, built around your business",
    secondaryCta: { label: "View pricing", href: "/pricing", kind: "link" },
  },
  {
    pillar: "Tax compliance",
    eyebrow: "SARS Registered Tax Practitioner",
    heading: "Tax compliance",
    highlight: "handled for you",
    body: "Provisional tax, VAT returns and SARS disputes handled with clear deadlines and written explanations. Your filing calendar stays visible and your records stay ready.",
    points: ["ITR12 and ITR14 returns filed on time", "Provisional tax calculated and submitted"],
    panelNote: "Deadlines tracked, records kept ready",
    secondaryCta: { label: SITE.phone, href: `tel:${SITE.phoneRaw}`, kind: "phone" },
  },
  {
    pillar: "Cloud accounting",
    eyebrow: "QuickBooks · Xero · Sage",
    heading: "Real-time financials",
    highlight: "anywhere",
    body: "Cloud accounting setup, migration and ongoing support. You will always know exactly where your business stands.",
    points: ["Setup and migration managed end to end", "Bank feeds, reconciliations and management accounts"],
    photo: {
      src: "/photos/home/hero-slide-3.jpg",
      alt: "Black women working together on a laptop",
      position: "center 42%",
    },
    panelNote: "Cloud tools, reconciled and supported",
    secondaryCta: { label: "Explore services", href: "/services", kind: "link" },
  },
];

const STATS = [
  { value: "SAIPA", label: "Professional Accountant (SA)" },
  { value: "2017", label: "Serving Clients Since" },
  { value: "8+", label: "Core Services" },
  { value: "100%", label: "Cloud-Based" },
];

function StatCard({ value, label, back }: { value: string; label: string; back: string }) {
  return (
    <div className="flex min-h-[80px] w-full flex-col items-center justify-center rounded-lg border border-white/10 bg-white/5 px-3 py-4 text-center">
      <div className="text-2xl font-bold text-accent-light">{value}</div>
      <div className="mt-1 text-xs text-brand-100">{label}</div>
      <p className="mt-2 text-[11px] leading-snug text-brand-100/90">{back}</p>
    </div>
  );
}

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const goTo = (index: number) => setCurrent(index);
  const next = () => setCurrent((index) => (index + 1) % SLIDES.length);
  const prev = () => setCurrent((index) => (index - 1 + SLIDES.length) % SLIDES.length);
  const slide = SLIDES[current];

  return (
    <MotionConfig reducedMotion="user">
      <section
        className="relative isolate overflow-hidden bg-brand-dark text-white"
        aria-label="Sikatrix advisory highlights"
        aria-roledescription="carousel"
      >
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(36,82,164,0.45),transparent_45%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 opacity-[0.04] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:30px_30px]"
          aria-hidden="true"
        />

        <div className="container-page relative grid min-w-0 gap-5 py-6 sm:py-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-8 lg:py-8 xl:py-10">
          <div className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="min-w-0"
                role="group"
                aria-roledescription="slide"
                aria-label={`Slide ${current + 1} of ${SLIDES.length}: ${slide.pillar}`}
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-accent-light/40 bg-accent-light/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-accent-light">
                  <CheckCircle size={14} aria-hidden="true" />
                  {slide.pillar}
                </span>
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-100">
                  {slide.eyebrow}
                </p>
                <h1 className="mt-2 max-w-2xl min-h-[72px] text-3xl font-bold leading-tight text-white text-balance sm:min-h-[84px] sm:text-4xl lg:min-h-[96px] lg:text-5xl">
                  {slide.heading} <span className="text-accent-light">{slide.highlight}</span>
                </h1>
                <p className="mt-3 max-w-xl min-h-[92px] text-sm leading-relaxed text-brand-100 sm:min-h-[72px] sm:text-base md:min-h-[56px] lg:min-h-[72px]">
                  {slide.body}
                </p>
                <ul className="mt-4 flex min-h-[66px] flex-wrap gap-x-5 gap-y-1.5 sm:min-h-[40px]">
                  {slide.points.map((point) => (
                    <li key={point} className="flex items-center gap-1.5 text-sm text-brand-100">
                      <CheckCircle size={13} className="flex-shrink-0 text-accent-light" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link href="/contact" className="btn-primary justify-center px-5 py-2.5 text-sm">
                    Book a free consultation
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  {slide.secondaryCta.kind === "phone" ? (
                    <a
                      href={slide.secondaryCta.href}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-light"
                    >
                      <Phone size={14} aria-hidden="true" />
                      {slide.secondaryCta.label}
                    </a>
                  ) : (
                    <Link
                      href={slide.secondaryCta.href}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-light"
                    >
                      {slide.secondaryCta.label}
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex flex-wrap items-center gap-4" role="group" aria-label="Hero slide controls" data-testid="hero-slide-controls">
              <div className="flex items-center gap-1">
                {SLIDES.map((item, index) => (
                  <button
                    key={item.pillar}
                    type="button"
                    onClick={() => goTo(index)}
                    className="p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-light focus-visible:ring-offset-2 focus-visible:ring-offset-brand-dark"
                    aria-label={`Go to slide ${index + 1}: ${item.pillar}`}
                    aria-current={index === current ? "true" : undefined}
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-2 rounded-full transition-all duration-300 ${
                        index === current ? "w-7 bg-accent-light" : "w-2 bg-white/30 hover:bg-white/50"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/70 hover:border-white/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-light"
                  aria-label="Previous slide"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/70 hover:border-white/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-light"
                  aria-label="Next slide"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
              <span className="sr-only" aria-live="polite" aria-atomic="true">
                {`Slide ${current + 1} of ${SLIDES.length}: ${slide.pillar}`}
              </span>
              <span className="ml-auto text-sm font-semibold tabular-nums text-brand-100" aria-hidden="true">
                {current + 1}/{SLIDES.length}
              </span>
            </div>
          </div>

          <div className="relative order-last min-w-0">
            <div className="relative h-40 min-w-0 overflow-hidden rounded-2xl border border-white/15 bg-brand-light shadow-2xl shadow-black/30 sm:h-52 lg:h-[min(46svh,440px)] lg:max-h-[46svh] lg:rounded-3xl">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.pillar}
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeInOut" }}
                >
                  {slide.photo ? (
                    <>
                      <Image
                        src={slide.photo.src}
                        alt={slide.photo.alt}
                        fill
                        priority={current === 0}
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover"
                        style={{ objectPosition: slide.photo.position }}
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-brand-dark/85 via-brand-dark/10 to-transparent"
                        aria-hidden="true"
                      />
                    </>
                  ) : (
                    <DeadlineChart />
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <p className="inline-flex max-w-full rounded-xl border border-white/20 bg-brand-dark/80 px-3 py-2 text-xs font-semibold text-white backdrop-blur">
                  {slide.panelNote}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative h-1 bg-accent/60" aria-hidden="true" />

        <div className="relative bg-brand" data-testid="hero-stats-bar">
          <div className="container-page py-3 sm:py-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
              {STATS.map((stat, index) => (
                <StatCard key={stat.label} value={stat.value} label={stat.label} back={STAT_BACKS[index]} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
