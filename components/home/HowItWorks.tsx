import Image from "next/image";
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
    <section className="py-16 md:py-24 bg-neutral-50">
      <div className="container-page">
        <AnimateIn className="text-center mb-12 md:mb-16">
          <span className="section-label">How It Works</span>
          <h2 className="section-title mt-2">Simple, structured, and transparent</h2>
          <p className="section-subtitle mt-3 mx-auto">
            From first contact to monthly management accounts. A clear process designed around your business.
          </p>
        </AnimateIn>

        {/* Context image, with the motion clip beside it (below it on phones) */}
        <AnimateIn className="mb-12">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="relative h-52 sm:h-64 md:h-auto rounded-2xl overflow-hidden">
              <Image
                src="/photos/home/how-it-works.jpg"
                alt="A Black businessman seated at a laptop while a man in a suit leans in to look at the screen"
                fill
                className="object-cover"
                style={{ objectPosition: "center 20%" }}
                sizes="(max-width: 768px) 100vw, 600px"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/60 to-transparent" />
              <div className="absolute inset-0 flex items-center px-8">
                <p className="text-white font-semibold text-lg sm:text-xl max-w-xs leading-snug">
                  Up and running within <span className="text-accent-light">30 days</span> of your first call.
                </p>
              </div>
            </div>
            <MotionClip
              name="papers-to-one-page"
              alt="Your month on one page: sales of R1 240 000, profit before tax of R153 000 and R535 000 in the bank"
              about="loose slips becoming one monthly page"
              sizes="(max-width: 768px) 100vw, 600px"
            />
          </div>
          <p className="mt-2 text-xs text-neutral-500 text-right">Example figures, not a real client.</p>
        </AnimateIn>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, i) => (
            <AnimateIn key={step.number} delay={i * 100}>
              <div className="relative">
                {i < STEPS.length - 1 && (
                  <div className="step-line hidden lg:block absolute top-7 left-[4.25rem] w-[calc(100%-3.5rem)] h-px bg-neutral-200" aria-hidden="true" />
                )}
                <div className="relative z-10">
                  <div className="step-ring w-14 h-14 rounded-full border-2 border-brand bg-white text-accent font-bold flex items-center justify-center text-lg mb-4 mx-auto lg:mx-0">
                    {step.number}
                  </div>
                  <h3 className="text-base font-semibold text-neutral-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-neutral-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            </AnimateIn>
          ))}
        </div>
      </div>
    </section>
  );
}
