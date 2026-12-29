import { AnimateIn } from "@/components/ui/AnimateIn";
import MotionClip from "@/components/shared/MotionClip";

const STEPS = [
  {
    number: "01",
    title: "Initial assessment",
    desc: "A free 30-minute consultation by phone, video or at our Alberton office. We look at your records, deadlines and any SARS letters.",
  },
  {
    number: "02",
    title: "Scope and fixed fee",
    desc: "You receive a written scope and a fixed-fee quote before any work starts. Hourly billing applies only to advice, SARS audits and objections.",
  },
  {
    number: "03",
    title: "Onboarding",
    desc: "We agree an engagement letter, collect your documents and set up or connect your cloud accounting system.",
  },
  {
    number: "04",
    title: "Delivery and reporting",
    desc: "We prepare and file your returns on time and send regular reports, so you always know where your business stands.",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-10 md:py-20 bg-brand-50">
      <div className="container-page">
        <AnimateIn className="text-center mb-7 md:mb-14">
          <span className="section-label">How It Works</span>
          <h2 className="section-title mt-2">Simple, structured, and transparent</h2>
          <p className="section-subtitle mt-3 mx-auto">
            From first contact to monthly management accounts. A clear process designed around your business.
          </p>
        </AnimateIn>

        {/* The promise, with the motion clip beside it (below it on phones) */}
        <AnimateIn className="mb-6 md:mb-14">
          <div className="grid items-center gap-5 md:grid-cols-[2fr_3fr] md:gap-10">
            <p className="text-center md:text-left text-xl sm:text-2xl lg:text-3xl font-semibold leading-snug text-balance text-brand-dark">
              Up and running within <span className="whitespace-nowrap text-accent-dark">30 days</span> of your first call.
            </p>
            <div>
              <MotionClip
                name="papers-to-one-page"
                alt="Your month on one page: sales of R1 240 000, profit before tax of R153 000 and R535 000 in the bank"
                about="loose slips becoming one monthly page"
                sizes="(max-width: 768px) 100vw, 700px"
              />
              <p className="mt-2 text-xs text-neutral-600 text-center md:text-right">Example figures, not a real client.</p>
            </div>
          </div>
        </AnimateIn>

        {/* The number stands beside its step up to tablet, and above it on a desktop */}
        <ol className="grid gap-x-8 gap-y-6 rounded-2xl bg-brand-dark p-5 sm:grid-cols-2 sm:p-8 lg:grid-cols-4 lg:gap-x-6">
          {STEPS.map((step, i) => (
            <li key={step.number}>
              <AnimateIn delay={i * 100} className="relative flex h-full gap-4 lg:block">
                {i < STEPS.length - 1 && (
                  <>
                    <div className="absolute -bottom-6 left-6 top-12 w-px bg-accent/60 sm:hidden" aria-hidden="true" />
                    <div className="step-line hidden lg:block absolute top-6 left-16 w-[calc(100%-3.25rem)] h-px bg-white/20" aria-hidden="true" />
                  </>
                )}
                <div className="step-ring relative w-12 h-12 flex-shrink-0 rounded-full border-2 border-accent-light bg-brand-dark text-accent-light font-bold flex items-center justify-center text-base lg:mb-4">
                  {step.number}
                </div>
                <div className="min-w-0 pt-0.5">
                  <h3 className="text-base font-semibold text-white mb-1">{step.title}</h3>
                  <p className="text-sm text-brand-100 leading-relaxed">{step.desc}</p>
                </div>
              </AnimateIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
