import Link from "next/link";
import FadeIn from "../FadeIn";
import Attribution from "../ui/Attribution";
import { Arrow, ctaType } from "../ui/cta";
import { focusDual } from "./styles";

export interface ReviewData {
  id: string;
  name: string;
  place: string;
  when: string;
  short: string;
  // The park this review belongs to, resolved from workshopHref. Absent when
  // the href does not match a destination page.
  trip?: { slug: string; name: string };
}

// Real guest words only (lib/testimonials.json, published). On charcoal by
// default; "light" sits on paper (the listing, below the dark promises band).
export default function ReviewList({
  id,
  heading,
  items,
  linkTrips = false,
  showAllLink = false,
  rule = true,
  tone = "dark",
}: {
  id: string;
  heading: string;
  items: ReviewData[];
  linkTrips?: boolean;
  showAllLink?: boolean;
  // The short olive line above the heading. The listing goes without.
  rule?: boolean;
  tone?: "dark" | "light";
}) {
  if (items.length === 0) return null;
  const dark = tone === "dark";
  const linkClass = `group inline-flex min-h-[44px] items-center gap-2 self-start ${ctaType} transition-colors duration-300 ${dark ? "text-olive hover:text-white" : "text-olive-dark hover:text-charcoal"} ${focusDual}`;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`scroll-mt-40 ${dark ? "bg-charcoal text-white" : "bg-paper text-charcoal"}`}
    >
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-14 px-6 py-24 md:px-10 md:py-32">
        <div className="flex flex-col gap-5">
          {rule && (
            <span aria-hidden="true" className="block h-px w-12 bg-olive" />
          )}
          <h2
            id={`${id}-heading`}
            className="font-display text-[2rem] font-medium leading-[1.1] tracking-[-0.01em] md:text-[2.75rem]"
          >
            {heading}
          </h2>
        </div>
        <ul
          className={`grid gap-12 ${items.length >= 3 ? "lg:grid-cols-3" : items.length === 2 ? "md:grid-cols-2" : ""}`}
        >
          {items.map((t, i) => (
            <li key={t.id}>
              <FadeIn delay={i * 100} className="h-full">
                <figure
                  className={`flex h-full flex-col gap-6 border-t pt-8 ${dark ? "border-olive/60" : "border-olive-dark/40"}`}
                >
                  <blockquote
                    className={`font-display text-[21px] italic leading-[1.45] ${dark ? "text-white/85" : "text-charcoal/85"}`}
                  >
                    &ldquo;{t.short}&rdquo;
                  </blockquote>
                  <figcaption className="mt-auto flex flex-col gap-3">
                    <Attribution
                      name={t.name}
                      place={t.place}
                      date={t.trip ? `${t.trip.name} · ${t.when}` : t.when}
                      size="featured"
                      dark={dark}
                    />
                    {linkTrips && t.trip && (
                      <Link
                        href={`/destinations/${t.trip.slug}`}
                        className={linkClass}
                      >
                        The {t.trip.name} expedition <Arrow />
                      </Link>
                    )}
                  </figcaption>
                </figure>
              </FadeIn>
            </li>
          ))}
        </ul>
        {showAllLink && (
          <Link
            href="/testimonials"
            className={linkClass}
          >
            Read the stories <Arrow />
          </Link>
        )}
      </div>
    </section>
  );
}
