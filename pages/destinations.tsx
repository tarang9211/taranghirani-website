// The expeditions listing. Every trip fact comes from lib/destinations.json
// (through lib/expeditions.ts) and every quote from lib/testimonials.json.
// Chain: country -> parks (destinations) -> experiences (departures) ->
// reviews (testimonials linked to a park by workshopHref).
//
// Left out until the data exists: "Something Special" and the Asili Private
// band.

import Link from "next/link";
import {
  Bed,
  CalendarCheck,
  Camera,
  FileText,
  Footprints,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import PageMeta from "../components/PageMeta";
import FadeIn from "../components/FadeIn";
import HeroImage from "../components/ui/HeroImage";
import FieldNotes from "../components/home-v2/FieldNotes";
import LeafAccordion from "../components/expeditions/LeafAccordion";
import EnquireSection from "../components/home-v2/EnquireSection";
import DepartureCard, {
  DepartureCardData,
} from "../components/expeditions/DepartureCard";
import ReviewList, { ReviewData } from "../components/expeditions/ReviewList";
import {
  buttonLight,
  buttonOutlineLight,
  sectionHeading,
  textLink,
} from "../components/expeditions/styles";
import { Arrow } from "../components/ui/cta";
import { ORGANIZATION_REF, SITE_URL } from "../lib/constants";
import {
  DESTINATIONS,
  activeDestinations,
  bookByLabel,
  formatDateRange,
  formatDuration,
  formatSafaris,
  todayISO,
  visibleDepartures,
  waitlistHref,
} from "../lib/expeditions";

import { featuredTestimonials } from "../lib/testimonials";

const HERO = {
  publicId: "_Z9_20251231_TMH_2311_wm_wyiafz",
  alt: "Wildlife scene at dawn, photographed during a field expedition",
};

const PAGE_URL = `${SITE_URL}/destinations`;
const PAGE_TITLE = "Wildlife Photography Safaris and Expeditions";
const PAGE_DESCRIPTION =
  "Days in the field with a working photographer and expedition leader. India and Africa. Small groups and one to one.";
const OG_IMAGE =
  "https://res.cloudinary.com/duiyn8wll/image/upload/w_1200,h_630,c_fill,f_jpg,q_auto/DSC_0959_hshxmc";

// Payment steps, word for word from the trip pages and /terms (section 5).
const BOOKING_STEPS = [
  {
    Icon: MessageCircle,
    title: "Send an enquiry",
    body: "Every message is read personally and answered within 48 hours.",
  },
  {
    Icon: ShieldCheck,
    title: "Pay the advance",
    body: "A 50% advance confirms your seat.",
  },
  {
    Icon: CalendarCheck,
    title: "Pay the balance",
    body: "The balance is due 45 days before the trip starts.",
  },
  {
    Icon: FileText,
    title: "Booking close to the date",
    body: "If you book less than 45 days before the trip, the full amount is due at booking.",
  },
];


// "What every Asili expedition keeps": brand copy approved by Tarang (7 Dec 2026).
const PROMISES = [
  {
    Icon: Footprints,
    title: "Hosted in person",
    text: "Tarang tracks in India himself, reading pugmarks, alarm calls and terrain to find the wildlife.",
  },
  {
    Icon: Users,
    title: "Small by design",
    text: "Three to six guests. Everyone gets a good seat in the jeep, and the day can bend around what the forest is doing.",
  },
  {
    Icon: Bed,
    title: "Handpicked stays",
    text: "Every lodge and rest house is chosen after researching where the wildlife moves that month, and we have stayed in each one ourselves.",
  },
  {
    Icon: Camera,
    title: "Fieldcraft",
    text: "Bring a camera or simply watch. Help with light, settings and editing is there when you ask for it.",
  },
];

// "Questions we hear most". Static copy, approved 7 Dec 2026.
const FAQ = [
  {
    q: "Who is this trip for?",
    a: "All wildlife enthusiasts, nature enthusiasts, and photographers looking to hone their fieldcraft are welcome.",
  },
  {
    q: "How many guests per trip?",
    a: "Small groups, limited to between 3 and 6 participants.",
  },
];

interface Props {
  seasonTitle: string;
  departures: DepartureCardData[];
  reviews: ReviewData[];
  areaServed: string[];
}

// "The 2027 Season" or, across a new year, "The 2026–27 Season".
function seasonTitle(years: number[]): string {
  if (years.length === 0) return "Upcoming Departures";
  const first = Math.min(...years);
  const last = Math.max(...years);
  return first === last
    ? `The ${first} Season`
    : `The ${first}–${String(last).slice(-2)} Season`;
}

export async function getStaticProps(): Promise<{ props: Props }> {
  const active = activeDestinations();
  const today = todayISO();

  const departures = active
    .flatMap((d) =>
      visibleDepartures(d).map((dep) => ({
        startDate: dep.startDate,
        card: {
          id: dep.id,
          destinationName: d.name,
          ...(d.tripName ? { tripName: d.tripName } : {}),
          tagline: d.tagline,
          destinationSlug: d.slug,
          dates: formatDateRange(dep),
          duration: formatDuration(dep),
          safaris: formatSafaris(dep, d),
          maxParticipants: dep.maxParticipants,
          soldOut: dep.status === "sold-out",
          ...(bookByLabel(dep, today)
            ? { bookBy: bookByLabel(dep, today) }
            : {}),
          ...(dep.status === "sold-out"
            ? { waitlistHref: waitlistHref(d, dep) }
            : {}),
        },
      })),
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  const years = departures.map((d) => Number(d.startDate.slice(0, 4)));


  const reviews: ReviewData[] = featuredTestimonials(3).map((t) => {
    const park = DESTINATIONS.find(
      (d) => `/destinations/${d.slug}` === t.workshopHref,
    );
    return {
      id: t.id,
      name: t.name,
      place: t.place,
      when: t.when,
      short: t.short,
      ...(park ? { trip: { slug: park.slug, name: park.name } } : {}),
    };
  });

  return {
    props: {
      seasonTitle: seasonTitle(years),
      departures: departures.map((d) => d.card),
      reviews,
      areaServed: active.map((d) => `${d.name}, ${d.country}`),
    },
  };
}

export default function ExpeditionsPage({
  seasonTitle,
  departures,
  reviews,
  areaServed,
}: Props) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Wildlife Photography Expeditions",
    serviceType: "Wildlife photography expedition",
    provider: ORGANIZATION_REF,
    areaServed: areaServed.map((name) => ({ "@type": "Place", name })),
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    image: OG_IMAGE,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <div className="bg-paper text-charcoal">
      <PageMeta
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        image={OG_IMAGE}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      </PageMeta>

      {/* HERO */}
      <header className="relative flex min-h-[78svh] flex-col justify-end overflow-hidden bg-charcoal md:min-h-[min(84svh,820px)]">
        <HeroImage
          publicId={HERO.publicId}
          alt={HERO.alt}
          className="object-center animate-slow-zoom motion-reduce:animate-none"
        />
        {/* Overlays from the handoff: top 0.78, bottom 0.92, left 0.8 to 0 at 75% */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.78)_0%,rgba(8,8,8,0)_30%,rgba(8,8,8,0)_50%,rgba(8,8,8,0.92)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,8,0.8)_0%,rgba(8,8,8,0)_75%)]"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 pb-16 pt-32 md:px-10 md:pb-20">
          <div className="flex max-w-[760px] flex-col gap-7">
            <h1 className="font-display text-[2.75rem] font-medium leading-[1.02] tracking-[-0.01em] text-white md:text-[4.25rem] lg:text-[5rem]">
              Wildlife photography, learned in the field.
            </h1>
            <p className="max-w-[560px] text-[17px] leading-[1.65] text-white/85 md:text-lg">
              Days in the field with a working photographer and expedition
              leader. India and Africa. Small groups and one to one.
            </p>
            <div className="mt-2 flex flex-wrap gap-4">
              {departures.length > 0 && (
                <a href="#season" className={buttonLight}>
                  See upcoming dates <Arrow />
                </a>
              )}
              <a href="#enquire" className={buttonOutlineLight}>
                Begin a conversation <Arrow />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* THE SEASON: one card per visible departure */}
      {departures.length > 0 && (
        <section
          id="season"
          aria-labelledby="season-heading"
          className="scroll-mt-24 bg-parchment"
        >
          <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-12 px-6 py-24 md:px-10 md:py-32">
            <div className="flex flex-col gap-5">
              <h2 id="season-heading" className={sectionHeading}>
                {seasonTitle}
              </h2>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {departures.map((d, i) => (
                <li key={`${d.destinationSlug}-${d.id}`}>
                  <FadeIn delay={i * 80} className="h-full">
                    <DepartureCard
                      data={d}
                      title="destination"
                      linkTitle
                      holdHref={`/destinations/${d.destinationSlug}#enquire`}
                    />
                  </FadeIn>
                </li>
              ))}
            </ul>
            <p className="text-[15px] text-smoke">
              Prices on request. Every itinerary is sent personally, with lodge
              details and payment terms.
            </p>
          </div>
        </section>
      )}

      {/* WHAT EVERY EXPEDITION KEEPS */}
      <section
        aria-labelledby="promises-heading"
        className="bg-charcoal text-white"
      >
        <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-14 px-6 py-24 md:px-10 md:py-[140px]">
          <h2
            id="promises-heading"
            className="max-w-[760px] font-display text-[2.25rem] font-medium leading-[1.1] tracking-[-0.01em] text-white md:text-[3.25rem]"
          >
            What every Asili expedition{" "}
            <span className="font-normal italic">keeps.</span>
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROMISES.map(({ Icon, title, text }, i) => (
              <li key={title}>
                <FadeIn
                  delay={i * 80}
                  className="flex h-full flex-col gap-3 border-t border-white/[0.12] pr-7 pt-8"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-[52px] w-[52px] shrink-0 items-center justify-center border border-olive/45 text-olive"
                  >
                    <Icon size={24} strokeWidth={1.5} />
                  </span>
                  <h3 className="font-display text-[22px] font-medium text-white">
                    {title}
                  </h3>
                  <p className="text-[17px] leading-[1.65] text-white/70">
                    {text}
                  </p>
                </FadeIn>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* IN THEIR WORDS */}
      <ReviewList
        id="reviews"
        heading="In their words"
        items={reviews}
        linkTrips
        showAllLink
        rule={false}
        tone="light"
      />

      {/* HOW BOOKING WORKS */}
      <section
        aria-labelledby="booking-heading"
        className="border-t border-charcoal/10 bg-paper"
      >
        <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-12 px-6 py-24 md:px-10 md:py-32">
          <div className="flex flex-col gap-5">
            <h2 id="booking-heading" className={sectionHeading}>
              How booking works
            </h2>
          </div>
          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {BOOKING_STEPS.map(({ Icon, title, body }) => (
              <li key={title} className="flex flex-col gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-[52px] w-[52px] items-center justify-center border border-olive-dark text-olive-dark"
                >
                  <Icon size={22} strokeWidth={1.5} />
                </span>
                <h3 className="font-display text-[22px] font-medium leading-tight">
                  {title}
                </h3>
                <p className="leading-[1.65] text-smoke">{body}</p>
              </li>
            ))}
          </ol>
          <Link href="/terms" className={`${textLink} self-start`}>
            Read the terms and conditions <Arrow />
          </Link>
        </div>
      </section>

      {/* QUESTIONS WE HEAR MOST */}
      <section
        aria-labelledby="faq-heading"
        className="border-t border-charcoal/10 bg-paper"
      >
        <div className="mx-auto grid w-full max-w-[1360px] gap-10 px-6 py-24 md:px-10 md:py-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
          <h2 id="faq-heading" className={sectionHeading}>
            Questions we hear most
          </h2>
          <div className="border-t border-charcoal/10">
            {FAQ.map(({ q, a }) => (
              <LeafAccordion key={q} title={q}>
                <p>{a}</p>
              </LeafAccordion>
            ))}
          </div>
        </div>
      </section>

      <FieldNotes tone="olive" />
      <EnquireSection source="workshops" tone="olive" />
    </div>
  );
}
