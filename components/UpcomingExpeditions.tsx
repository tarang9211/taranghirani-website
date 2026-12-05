import React from "react";
import Link from "next/link";
import Image from "next/image";
import FadeIn from "./FadeIn";
import { activeDestinations, visibleDepartures } from "../lib/expeditions";

export default function UpcomingExpeditions() {
  const destinations = activeDestinations();

  const titleColor = "text-charcoal";
  // Sage (2.45:1 on paper) fails WCAG AA as text on the light surface, so the
  // eyebrows use the darker bark tint.
  const eyebrowColor = "text-bark";

  return (
    <section id="expeditions" className="scroll-mt-16 bg-paper py-24 md:py-32">
      <div className="mx-auto max-w-5xl px-6 md:px-12 lg:px-20">
        <FadeIn>
          <div className="mb-14 text-center md:mb-20">
            <p className={`text-xs font-medium uppercase tracking-eyebrow ${eyebrowColor}`}>
              Upcoming expeditions
            </p>
            <h2
              className={`mt-6 font-display text-3xl font-semibold tracking-tight md:text-4xl lg:text-5xl ${titleColor}`}
            >
              Join a Fixed-Date Expedition
            </h2>
          </div>
        </FadeIn>

        <div className="space-y-10 md:space-y-12">
          {destinations.map((dest, i) => (
            <FadeIn key={dest.slug} delay={i * 80}>
              <Link
                href={`/destinations/${dest.slug}`}
                className="group block overflow-hidden border border-charcoal/10 transition-colors duration-300 hover:border-sage md:grid md:grid-cols-2"
              >
                <div className="relative aspect-[3/2] w-full overflow-hidden md:aspect-auto md:h-full md:min-h-[20rem]">
                  <Image
                    src={dest.image}
                    alt={dest.imageAlt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-8 md:p-12 lg:p-14">
                  <p className={`text-xs font-medium uppercase tracking-eyebrow ${eyebrowColor}`}>
                    {dest.location}
                  </p>
                  <h3
                    className={`mt-5 font-display text-2xl font-semibold tracking-tight md:text-3xl ${titleColor}`}
                  >
                    Wildlife Photography Expedition in {dest.name}
                  </h3>
                  <p className="mt-4 text-base text-charcoal/85 md:text-lg">
                    {(() => {
                      const count = visibleDepartures(dest).length;
                      return `${count} upcoming departure${count === 1 ? "" : "s"}`;
                    })()}
                  </p>
                  <p className="mt-3 text-base leading-[1.75] text-smoke md:text-lg">
                    {dest.summary}
                  </p>
                  <span
                    className="mt-8 inline-flex items-center gap-3 border-b border-charcoal/30 pb-1 text-xs font-medium uppercase tracking-cta text-charcoal transition-colors duration-300 group-hover:border-sage group-hover:text-sage"
                  >
                    View expedition
                    <span
                      aria-hidden
                      className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                    >
                      &rarr;
                    </span>
                  </span>
                </div>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
