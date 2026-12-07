// One template for every destination (park) at /destinations/<slug>.
// Every trip fact comes from lib/destinations.json; reviews are the published
// testimonials whose workshopHref is this page. Sections whose data does not
// exist yet (highlights with titles, photography, where you stay, trip name)
// are left out until the fields are approved and added.

import { useState } from "react";
import type { GetStaticPaths, GetStaticProps } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Bed,
  Binoculars,
  Calendar,
  FileText,
  Instagram,
  Luggage,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  Trees,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import PageMeta from "../../components/PageMeta";
import FadeIn from "../../components/FadeIn";
import ContactForm from "../../components/ContactForm";
import HostIntro from "../../components/home-v2/HostIntro";
import DepartureCard from "../../components/expeditions/DepartureCard";
import LeafAccordion from "../../components/expeditions/LeafAccordion";
import ReviewList, { ReviewData } from "../../components/expeditions/ReviewList";
import TripCard, { TripCardData } from "../../components/expeditions/TripCard";
import {
  buttonDark,
  buttonLight,
  buttonOutline,
  focusDual,
  sectionHeading,
  subHeading,
} from "../../components/expeditions/styles";
import { Arrow } from "../../components/ui/cta";
import {
  PHONE_NUMBER_DISPLAY,
  PHONE_TEL,
  EMAIL,
  EMAIL_MAILTO,
  INSTAGRAM_URL,
  WHATSAPP_URL,
  FOUNDER_ID,
  FOUNDER_NAME,
  ORGANIZATION_REF,
  SITE_URL,
} from "../../lib/constants";
import { jsonLdGraph } from "../../lib/jsonLd";
import {
  DESTINATIONS,
  activeDestinations,
  visibleDepartures,
  formatDateRange,
  formatDateRangeLong,
  nextDeparture,
  tripNights,
} from "../../lib/expeditions";
import type { Departure, Destination } from "../../lib/expeditions";

import { testimonialsForDestination } from "../../lib/testimonials";

// The next departure's short dates for a trip card ("Apr 7–11, 2027").
function nextDatesProp(d: Destination): { nextDates?: string } {
  const dep = nextDeparture(d);
  return dep ? { nextDates: formatDateRange(dep) } : {};
}

interface Props {
  dest: Destination;
  reviews: ReviewData[];
  others: TripCardData[];
}

// Every destination gets a page, even with no visible departures: it falls
// back to the "No upcoming dates" state rather than a 404.
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: DESTINATIONS.map((d) => ({ params: { slug: d.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const dest = DESTINATIONS.find((d) => d.slug === params?.slug)!;
  return {
    props: {
      dest,
      reviews: testimonialsForDestination(dest.slug).map((t) => ({
        id: t.id,
        name: t.name,
        place: t.place,
        when: t.when,
        short: t.short,
      })),
      others: activeDestinations()
        .filter((d) => d.slug !== dest.slug)
        .map((d) => ({
          slug: d.slug,
          name: d.name,
          ...(d.tripName ? { tripName: d.tripName } : {}),
          ...nextDatesProp(d),
          location: d.location,
          summary: d.summary,
          image: d.image,
          imageAlt: d.imageAlt,
        })),
    },
  };
};

// Approved static line from the handoff (Who is this for?).
const WHO_IS_THIS_FOR =
  "This expedition is open to wildlife enthusiasts and photographers who want to understand field craft.";

const BODY = "text-[17px] leading-[1.7] text-smoke";

// Icons for the key facts, by the label in destinations.json.
const FACT_ICONS: Record<string, LucideIcon> = {
  Dates: Calendar,
  Duration: Moon,
  Safaris: Binoculars,
  Accommodation: Bed,
  Base: MapPin,
  "Starts and ends": MapPin,
  "Nearest airport": Luggage,
  Group: Users,
  Price: FileText,
};

// Renders [text](/path) inside page copy as an internal link.
function RichText({ text }: { text: string }) {
  // split with capture groups yields [plain, label, href, plain, ...]
  const parts = text.split(/\[([^\]]+)\]\(([^)]+)\)/);
  return (
    <>
      {parts.map((part, i) =>
        i % 3 === 1 ? (
          <Link
            key={i}
            href={parts[i + 1]}
            className={`text-charcoal underline decoration-olive-dark underline-offset-4 transition-colors duration-300 hover:text-olive-dark ${focusDual}`}
          >
            {part}
          </Link>
        ) : i % 3 === 2 ? null : (
          part
        ),
      )}
    </>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-[1.6]">
          <span
            aria-hidden="true"
            className="mt-[0.8em] block h-px w-3 shrink-0 bg-olive-dark"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function DestinationExpeditionPage({
  dest,
  reviews,
  others,
}: Props) {
  const { name, page } = dest;
  // Departures shown on this page. Expired ones drop out everywhere.
  const departures = visibleDepartures(dest);
  const nextDeparture = departures.find((d) => d.status === "open");

  // The departure a "Hold a seat" click refers to. Defaults to the soonest
  // open departure; with none open, the form asks about the next dates.
  const [enquiry, setEnquiry] = useState<Departure | undefined>(nextDeparture);

  const pageUrl = `${SITE_URL}/destinations/${dest.slug}`;
  // Full region name in title + h1: searchers type "Madhya Pradesh", not "MP".
  const pageTitle = `Wildlife Photography Expedition in ${page.fullLocation}`;
  // Snippet lists only the next bookable date. Sold-out departures stay out
  // of the SERP, and the string stays under ~155 chars.
  const pageDescription =
    page.metaLead +
    (nextDeparture
      ? ` Next departure: ${formatDateRange(nextDeparture)}.`
      : "") +
    " Limited seats.";

  // Carries through to the enquiry notification so it is clearly a lead for
  // this destination and a specific departure.
  const subject = enquiry
    ? `${name} Wildlife Photography Expedition, ${formatDateRange(enquiry)}`
    : `${name} Wildlife Photography Expedition`;
  const message = enquiry
    ? `Hi Tarang, I'd like to enquire about the ${name} wildlife photography expedition (${formatDateRange(enquiry)}). Please share availability and next steps.`
    : `Hi Tarang, I'd like to enquire about the next ${name} wildlife photography expedition. Please share upcoming dates and next steps.`;
  const whatsappHref =
    `${WHATSAPP_URL}?text=` +
    encodeURIComponent(
      enquiry
        ? `I'm interested in the ${name} expedition (${formatDateRange(enquiry)})`
        : `I'm interested in the ${name} expedition`,
    );

  const { event } = page;
  // One schema.org Event per visible departure, each with its own identity.
  // Start/end times match the Day 1 arrival and last-day transfer.
  const eventsJsonLd = departures.map((dep) => ({
    "@context": "https://schema.org",
    "@type": "Event",
    "@id": `${pageUrl}#${dep.id}`,
    name: `Wildlife Photography Expedition in ${name} (${formatDateRange(dep)})`,
    description: dep.seasonNote ?? pageDescription,
    startDate: `${dep.startDate}T${event.startTime}`,
    endDate: `${dep.endDate}T${event.endTime}`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    maximumAttendeeCapacity: dep.maxParticipants,
    image: page.ogImage,
    url: `${pageUrl}#${dep.id}`,
    location: {
      "@type": "Place",
      name: event.placeName,
      address: {
        "@type": "PostalAddress",
        addressLocality: event.addressLocality,
        addressRegion: event.addressRegion,
        addressCountry: event.addressCountry,
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: event.latitude,
        longitude: event.longitude,
      },
    },
    organizer: ORGANIZATION_REF,
    // The founder leads every trip in person.
    performer: {
      "@type": "Person",
      "@id": FOUNDER_ID,
      name: FOUNDER_NAME,
    },
    offers: {
      "@type": "Offer",
      availability:
        dep.status === "sold-out"
          ? "https://schema.org/SoldOut"
          : "https://schema.org/LimitedAvailability",
      url: `${pageUrl}#${dep.id}`,
      validFrom: event.enquiriesOpen,
    },
  }));

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Expeditions",
        item: `${SITE_URL}/destinations`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: page.fullLocation,
        item: pageUrl,
      },
    ],
  };

  // Group size from the visible departures, never from copy.
  const sizes = departures.map((d) => d.maxParticipants);
  const groupValue =
    sizes.length === 0
      ? null
      : Math.min(...sizes) === Math.max(...sizes)
        ? `Up to ${sizes[0]} guests`
        : `${Math.min(...sizes)} to ${Math.max(...sizes)} guests`;

  const facts = [
    ...(nextDeparture
      ? [{ label: "Dates", value: formatDateRange(nextDeparture) }]
      : []),
    ...page.facts,
    ...(groupValue ? [{ label: "Group", value: groupValue }] : []),
    { label: "Price", value: page.price },
  ];

  // The section menu links only to sections that render.
  const menu = [
    { href: "#overview", label: "Overview" },
    { href: "#journey", label: "The journey" },
    ...(reviews.length > 0 ? [{ href: "#reviews", label: "Reviews" }] : []),
    { href: "#dates", label: "Dates" },
    { href: "#included", label: "Included" },
    ...(page.gettingThere
      ? [{ href: "#getting-there", label: "Getting there" }]
      : []),
  ];

  const hold = (dep: Departure) => () => setEnquiry(dep);

  return (
    <div className="bg-paper text-charcoal">
      <PageMeta
        title={pageTitle}
        description={pageDescription}
        image={page.ogImage}
        brandSuffix={false}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdGraph([...eventsJsonLd, breadcrumbJsonLd]),
          }}
        />
      </PageMeta>

      {/* HERO */}
      <header className="relative flex min-h-[64svh] flex-col justify-end overflow-hidden bg-charcoal md:min-h-[min(76svh,760px)]">
        {/* shortcut: mobile crop tuned for the Panna frame, add a per-destination field if another hero crops badly */}
        <Image
          priority
          src={dest.image}
          alt={dest.imageAlt}
          fill
          sizes="100vw"
          className="animate-slow-zoom object-cover object-[62%_bottom] motion-reduce:animate-none md:object-center"
        />
        {/* Overlays from the handoff: top 0.78, bottom 0.92, left 0.8 to 0 at 75% */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.78)_0%,rgba(8,8,8,0)_30%,rgba(8,8,8,0)_45%,rgba(8,8,8,0.92)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,8,0.8)_0%,rgba(8,8,8,0)_75%)]"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 pb-14 pt-28 md:px-10 md:pb-20">
          <div className="flex max-w-[820px] flex-col gap-6">
            <h1 className="font-display text-[2.5rem] font-medium leading-[1.04] tracking-[-0.01em] text-white md:text-[3.5rem] lg:text-[4.25rem]">
              {dest.tripName ?? dest.name}
            </h1>
            <ul className="flex flex-col gap-2 text-[17px] text-white/85">
              <li className="flex items-center gap-3">
                <MapPin aria-hidden="true" size={20} strokeWidth={1.5} className="shrink-0 text-olive" />
                {page.fullLocation}
              </li>
              {departures.map((dep) => (
                <li key={dep.id} className="flex items-center gap-3">
                  <Calendar aria-hidden="true" size={20} strokeWidth={1.5} className="shrink-0 text-olive" />
                  <span>
                    {formatDateRangeLong(dep)}
                    {dep.status === "sold-out" && (
                      <span className="text-white/70">, sold out</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <p className="max-w-2xl text-[17px] leading-[1.65] text-white/70">
              {page.heroLine}
            </p>
            <div className="mt-2">
              {nextDeparture ? (
                <a
                  href="#enquire"
                  onClick={hold(nextDeparture)}
                  aria-label={`Hold a seat on ${name}, ${formatDateRangeLong(nextDeparture)}`}
                  className={buttonLight}
                >
                  Hold a seat <Arrow />
                </a>
              ) : (
                <a href="#enquire" className={buttonLight}>
                  Send an enquiry <Arrow />
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* KEY FACTS */}
      <section aria-label="Key facts" className="border-b border-charcoal/10 bg-parchment">
        <dl className="mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-x-10 gap-y-6 px-6 py-10 sm:grid-cols-2 md:px-10 lg:grid-cols-4">
          {facts.map((f) => {
            const Icon = FACT_ICONS[f.label] ?? Trees;
            return (
              <div key={`${f.label}-${f.value}`} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center border border-olive-dark text-olive-dark"
                >
                  <Icon size={20} strokeWidth={1.5} />
                </span>
                <div className="flex flex-col gap-1">
                  <dt className="text-sm uppercase tracking-[0.12em] text-smoke">
                    {f.label}
                  </dt>
                  <dd className="text-[17px] leading-snug text-charcoal">{f.value}</dd>
                </div>
              </div>
            );
          })}
        </dl>
      </section>

      {/* SECTION MENU: sticks under the fixed site navbar */}
      <nav
        aria-label="On this page"
        className="sticky top-[73px] z-40 border-b border-charcoal/10 bg-paper/95 backdrop-blur md:top-[77px]"
      >
        <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between gap-6 px-6 md:px-10">
          <ul className="-mx-2 flex min-w-0 flex-1 overflow-x-auto">
            {menu.map((m) => (
              <li key={m.href} className="shrink-0">
                <a
                  href={m.href}
                  className={`inline-flex min-h-[52px] items-center px-2 font-display text-sm uppercase tracking-nav text-smoke transition-colors duration-300 hover:text-charcoal md:px-3 ${focusDual}`}
                >
                  {m.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* OVERVIEW, with the booking card beside it on wide screens */}
      <section
        id="overview"
        aria-labelledby="overview-heading"
        className="scroll-mt-40 bg-paper"
      >
        <div className="mx-auto grid w-full max-w-[1360px] gap-x-16 gap-y-14 px-6 py-24 md:px-10 md:py-28 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-16">
            <FadeIn className="flex max-w-[760px] flex-col gap-6">
              <h2 id="overview-heading" className={sectionHeading}>
                Overview
              </h2>
              <div className={`flex flex-col gap-5 ${BODY}`}>
                {page.intro.map((p) => (
                  <p key={p}>
                    <RichText text={p} />
                  </p>
                ))}
              </div>
            </FadeIn>

            <FadeIn className="flex max-w-[760px] flex-col gap-5">
              <h3 className={subHeading}>Why {name}</h3>
              <div className={`flex flex-col gap-5 ${BODY}`}>
                {page.why.map((p) => (
                  <p key={p}>
                    <RichText text={p} />
                  </p>
                ))}
              </div>
            </FadeIn>

            <div className="max-w-[760px] border-t border-charcoal/10">
              <LeafAccordion title="Who is this for?" defaultOpen>
                <p>{WHO_IS_THIS_FOR}</p>
              </LeafAccordion>
              <LeafAccordion title="What can you expect?">
                <div className="flex flex-col gap-4">
                  {page.howTheDaysRun.map((p) => (
                    <p key={p}>
                      <RichText text={p} />
                    </p>
                  ))}
                </div>
              </LeafAccordion>
              {page.goodToKnow && page.goodToKnow.length > 0 && (
                <LeafAccordion title="Good to know">
                  <Bullets items={page.goodToKnow} />
                </LeafAccordion>
              )}
            </div>
          </div>

          {/* BOOKING CARD: sticky on wide screens, stacked on phones */}
          <aside aria-labelledby="booking-card-heading" className="lg:row-span-1">
            <div className="flex flex-col gap-6 border border-charcoal/10 bg-white p-7 lg:sticky lg:top-[160px]">
              <h2
                id="booking-card-heading"
                className="font-display text-[24px] font-medium leading-tight"
              >
                Dates and price
              </h2>
              {departures.length > 0 ? (
                <ul className="flex flex-col divide-y divide-charcoal/10 border-y border-charcoal/10">
                  {departures.map((dep) => (
                    <li key={dep.id} className="flex flex-col gap-1 py-3">
                      <span className="text-[17px] text-charcoal">
                        {formatDateRangeLong(dep)}
                      </span>
                      <span
                        className={`text-[15px] ${dep.status === "sold-out" ? "text-rust" : "text-olive-dark"}`}
                      >
                        {dep.status === "sold-out" ? "Sold out" : "Seats open"}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[17px] text-charcoal">No upcoming dates</p>
              )}
              <dl className="flex items-baseline justify-between gap-4">
                <dt className="text-sm uppercase tracking-[0.12em] text-smoke">Price</dt>
                <dd className="text-right text-[17px] text-charcoal">{page.price}</dd>
              </dl>
              {nextDeparture ? (
                <a
                  href="#enquire"
                  onClick={hold(nextDeparture)}
                  aria-label={`Hold a seat on ${name}, ${formatDateRangeLong(nextDeparture)}`}
                  className={`${buttonDark} w-full`}
                >
                  Hold a seat <Arrow />
                </a>
              ) : (
                <a href="#enquire" className={`${buttonOutline} w-full`}>
                  Send an enquiry <Arrow />
                </a>
              )}
              <p className="text-sm leading-[1.6] text-smoke">
                A 50% advance confirms your seat. The balance is due 45 days
                before the trip starts. See the{" "}
                <Link
                  href="/terms"
                  className={`text-charcoal underline decoration-olive-dark underline-offset-4 hover:text-olive-dark ${focusDual}`}
                >
                  terms and conditions
                </Link>
                .
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* THE JOURNEY */}
      <section
        id="journey"
        aria-labelledby="journey-heading"
        className="scroll-mt-40 border-t border-charcoal/10 bg-parchment"
      >
        <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-12 px-6 py-24 md:px-10 md:py-28">
          <div className="flex flex-col gap-5">
            <h2 id="journey-heading" className={sectionHeading}>
              The journey
            </h2>
          </div>
          <ol className="flex flex-col border-t border-charcoal/10">
            {page.itinerary.map((block) => (
              <li
                key={block.day}
                className="grid gap-4 border-b border-charcoal/10 py-8 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-display text-[17px] text-olive-dark">
                    {block.day}
                  </span>
                  <h3 className="font-display text-[24px] font-medium leading-tight">
                    {block.title}
                  </h3>
                </div>
                <ul className="flex flex-col gap-2">
                  {block.items.map((item) => (
                    <li
                      key={`${item.time}-${item.text}`}
                      className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 text-[15px] leading-[1.6]"
                    >
                      <span className="text-olive-dark">{item.time}</span>
                      <span className="text-smoke">{item.text}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* REVIEWS of this park (hidden when none match) */}
      <ReviewList
        id="reviews"
        heading="In their words"
        items={reviews}
        rule={false}
      />

      {/* YOUR HOST */}
      <HostIntro
        eyebrow={null}
        imageClassName="max-h-[680px] flex-[1_1_360px] rounded-lg"
      />

      {/* DATES: one card per visible departure */}
      <section
        id="dates"
        aria-labelledby="dates-heading"
        className="scroll-mt-40 border-t border-charcoal/10 bg-parchment"
      >
        <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-12 px-6 py-24 md:px-10 md:py-28">
          <div className="flex flex-col gap-5">
            <h2 id="dates-heading" className={sectionHeading}>
              Dates and availability
            </h2>
          </div>
          {departures.length > 0 ? (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {departures.map((dep) => (
                <li key={dep.id}>
                  <DepartureCard
                    anchorId={dep.id}
                    title="dates"
                    holdHref="#enquire"
                    onHold={hold(dep)}
                    data={{
                      id: dep.id,
                      destinationName: name,
                      ...(dest.tripName ? { tripName: dest.tripName } : {}),
                      destinationSlug: dest.slug,
                      dates: formatDateRangeLong(dep),
                      nights: tripNights(dep),
                      maxParticipants: dep.maxParticipants,
                      soldOut: dep.status === "sold-out",
                      ...(dep.seasonNote ? { seasonNote: dep.seasonNote } : {}),
                    }}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[17px] text-charcoal">No upcoming dates</p>
          )}
        </div>
      </section>

      {/* WHAT IS AND IS NOT INCLUDED */}
      <section
        id="included"
        aria-labelledby="included-heading"
        className="scroll-mt-40 border-t border-charcoal/10 bg-parchment"
      >
        <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-12 px-6 py-24 md:px-10 md:py-28">
          <div className="flex flex-col gap-5">
            <h2 id="included-heading" className={sectionHeading}>
              What is included
            </h2>
          </div>
          <div className={`grid gap-12 md:grid-cols-2 ${BODY}`}>
            <div className="flex flex-col gap-5">
              <h3 className={subHeading + " text-charcoal"}>Included</h3>
              <Bullets items={page.included} />
            </div>
            <div className="flex flex-col gap-5">
              <h3 className={subHeading + " text-charcoal"}>Not included</h3>
              <Bullets items={page.notIncluded} />
            </div>
          </div>
        </div>
      </section>

      {/* GETTING THERE (optional) */}
      {page.gettingThere && (
        <section
          id="getting-there"
          aria-labelledby="getting-there-heading"
          className="scroll-mt-40 border-t border-charcoal/10 bg-paper"
        >
          <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-10 px-6 py-24 md:px-10 md:py-28">
            <div className="flex flex-col gap-5">
              <h2 id="getting-there-heading" className={sectionHeading}>
                Getting there
              </h2>
            </div>
            <p className={`max-w-[760px] ${BODY}`}>
              <RichText text={page.gettingThere.intro} />
            </p>
            <dl className="flex max-w-[760px] flex-col border-t border-charcoal/10">
              {page.gettingThere.routes.map((route) => (
                <div
                  key={route.label}
                  className="grid gap-2 border-b border-charcoal/10 py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6"
                >
                  <dt className="text-sm uppercase tracking-[0.12em] text-olive-dark">
                    {route.label}
                  </dt>
                  <dd className="text-[17px] text-charcoal">{route.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* OTHER EXPEDITIONS */}
      {others.length > 0 && (
        <section
          aria-labelledby="others-heading"
          className="border-t border-charcoal/10 bg-parchment"
        >
          <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-12 px-6 py-24 md:px-10 md:py-28">
            <div className="flex flex-col gap-5">
              <h2 id="others-heading" className={sectionHeading}>
                Other expeditions
              </h2>
            </div>
            <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((t, i) => (
                <li key={t.slug}>
                  <TripCard trip={t} delay={i * 100} variant="compact" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ENQUIRE: the existing #enquire target, on forest */}
      <section
        id="enquire"
        aria-labelledby="enquire-heading"
        className="scroll-mt-40 bg-forest text-white"
      >
        <div className="mx-auto flex w-full max-w-[1360px] flex-wrap gap-16 px-6 py-24 md:gap-[72px] md:px-10 md:py-32">
          <div className="flex flex-[1_1_360px] flex-col gap-6">
            <h2
              id="enquire-heading"
              className="font-display text-[2.125rem] font-medium leading-[1.08] md:text-5xl"
            >
              Enquire about this expedition
            </h2>
            {departures.length === 0 && (
              <p className="text-[17px] text-white">No upcoming dates</p>
            )}
            <p className="leading-[1.7] text-white/85">
              Seats are limited and offered on a first-come, first-served
              basis. Every message is read personally and answered within 48
              hours.
            </p>
            <ul className="mt-2 flex flex-wrap gap-3">
              {[
                {
                  href: whatsappHref,
                  label: "WhatsApp",
                  aria: `Chat on WhatsApp at ${PHONE_NUMBER_DISPLAY} about the ${name} expedition`,
                  Icon: MessageCircle,
                  external: true,
                },
                {
                  href: PHONE_TEL,
                  label: "Call",
                  aria: `Call ${PHONE_NUMBER_DISPLAY}`,
                  Icon: Phone,
                  external: false,
                },
                {
                  href: EMAIL_MAILTO,
                  label: "Email",
                  aria: `Email ${EMAIL}`,
                  Icon: Mail,
                  external: false,
                },
                {
                  href: INSTAGRAM_URL,
                  label: "Instagram",
                  aria: "Asili Safaris on Instagram",
                  Icon: Instagram,
                  external: true,
                },
              ].map(({ href, label, aria, Icon, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={aria}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className={`inline-flex min-h-[44px] items-center gap-2.5 border border-white/40 px-[18px] py-3 text-[15px] text-white transition-colors duration-300 hover:border-olive hover:text-olive ${focusDual}`}
                  >
                    <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-sm leading-relaxed text-white/70">
              {EMAIL}, {PHONE_NUMBER_DISPLAY}
            </p>
          </div>
          <div className="flex-[2_1_520px]">
            {/* key remounts the form when the visitor picks a different
                departure: defaultMessage feeds an uncontrolled textarea, so
                a remount is the only way the prefill can change. */}
            <ContactForm
              key={enquiry?.id ?? "no-departure"}
              source="workshops"
              theme="dark"
              subject={subject}
              defaultMessage={message}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
