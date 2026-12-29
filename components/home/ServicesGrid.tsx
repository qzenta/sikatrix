import Link from "next/link";
import { SERVICES } from "@/lib/site";
import { AnimateIn } from "@/components/ui/AnimateIn";
import { MotionServiceCard } from "@/components/home/MotionServiceCard";

export default function ServicesGrid({ limit }: { limit?: number } = {}) {
  const visibleServices = limit ? SERVICES.slice(0, limit) : SERVICES;

  return (
    <section className="py-10 md:py-16 bg-brand-tint">
      <div className="container-page">
        <AnimateIn className="text-center mb-7 md:mb-12">
          <span className="section-label">What We Do</span>
          <h2 className="section-title mt-2">
            Accounting & tax services for South African SMEs
          </h2>
          <p className="section-subtitle mt-2 mx-auto">
            Fixed-fee by default. SAIPA-registered. Written quotes upfront.
          </p>
        </AnimateIn>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {visibleServices.map((service, i) => (
            <AnimateIn key={service.slug} delay={i * 80} className="h-full">
              <MotionServiceCard slug={service.slug} title={service.title} summary={service.summary} />
            </AnimateIn>
          ))}
        </div>

        <AnimateIn className="text-center mt-6" delay={200}>
          <Link href="/services" className="btn-secondary w-full text-sm sm:w-auto">
            View all services
          </Link>
        </AnimateIn>
      </div>
    </section>
  );
}
