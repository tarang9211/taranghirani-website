// One template for every destination (park) at /destinations/<slug>, built
// from the "Asili Expeditions Pages" design (Panna and Corbett artboards).
// Every trip fact comes from lib/destinations.json; the quote is a published
// testimonial for this park, else a featured one. Length, safaris and Book by
// are read from the primary departure. "Where you stay" stays out until
// lodge photos exist.

import type { GetStaticPaths, GetStaticProps } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { FileText, Luggage, MessageCircle, ShieldCheck } from "lucide-react";
import PageMeta from "../../components/PageMeta";
import FadeIn from "../../components/FadeIn";
import BookingForm from "../../components/expeditions/BookingForm";
import Highlights from "../../components/expeditions/Highlights";
import LeafAccordion from "../../components/expeditions/LeafAccordion";
import TripCard, { TripCardData } from "../../components/expeditions/TripCard";
import { focusDual } from "../../components/expeditions/styles";
import {
  EMAIL,
  EMAIL_MAILTO,
  ORGANIZATION_REF,
  PHONE_NUMBER_DISPLAY,
  SITE_URL,
  WHATSAPP_URL,
} from "../../lib/constants";
import { HOME_IMAGES, cloudinaryLoader } from "../../lib/homeImages";
import { jsonLdGraph } from "../../lib/jsonLd";
import {
  DESTINATIONS,
  activeDestinations,
  bookByLabel,
  formatDateRange,
  formatDateRangeLong,
  formatDayDate,
  formatDuration,
  formatLongDate,
  formatSafaris,
  openDepartures,
  todayISO,
  tripDays,
} from "../../lib/expeditions";
import type { Destination } from "../../lib/expeditions";
import {
  featuredTestimonials,
  testimonialsForDestination,
} from "../../lib/testimonials";

interface Quote {
  name: string;
  place: string;
  when: string;
  short: string;
}

interface Props {
  dest: Destination;
  quote: Quote | null;
  others: TripCardData[];
  // Build date (ISO). Book by dates that have passed are hidden.
  today: string;
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: DESTINATIONS.map((d) => ({ params: { slug: d.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const dest = DESTINATIONS.find((d) => d.slug === params?.slug)!;
  const t =
    testimonialsForDestination(dest.slug)[0] ?? featuredTestimonials(1)[0];
  return {
    props: {
      dest,
      quote: t
        ? { name: t.name, place: t.place, when: t.when, short: t.short }
        : null,
      others: activeDestinations()
        .filter((d) => d.slug !== dest.slug)
        .map((d) => {
          const dep = openDepartures(d)[0];
          return {
            slug: d.slug,
            name: d.name,
            ...(d.tripName ? { tripName: d.tripName } : {}),
            image: d.page.hero.image,
            imageAlt: d.page.hero.alt,
            imagePosition: d.page.hero.position,
            ...(dep ? { nextDates: formatDateRange(dep) } : {}),
          };
        }),
      today: todayISO(),
    },
  };
};

const productName = (name: string) => `${name} Safari & Photography Expedition`;

// Type and button styles from the design.
const container = "mx-auto box-border w-full max-w-[1360px] px-6 md:px-10";
const h2 =
  "m-0 font-display text-[clamp(34px,3.8vw,52px)] font-medium leading-[1.1] tracking-[-0.01em]";
const btn = `group inline-flex min-h-14 items-center gap-2.5 px-[30px] py-4 text-[17px] font-medium tracking-[0.01em] transition-colors duration-300 ${focusDual}`;
const btnSolid = `${btn} bg-white text-charcoal hover:bg-olive`;
const btnGhost = `${btn} border border-white/50 text-white hover:border-olive hover:text-olive`;
const btnDark = `${btn} justify-center bg-charcoal text-white hover:bg-olive-dark`;
const btnLine = `${btn} border border-charcoal/30 text-charcoal hover:border-olive-dark hover:text-olive-dark`;
const arrowLink = `group inline-flex min-h-[44px] items-center gap-2.5 text-[17px] font-medium text-charcoal transition-colors duration-300 hover:text-olive-dark ${focusDual}`;
const inlineLink = `text-charcoal underline decoration-olive-dark underline-offset-4 hover:text-olive-dark ${focusDual}`;

function Arrow() {
  return (
    <span
      aria-hidden="true"
      className="inline-block transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
    >
      &rarr;
    </span>
  );
}

function Bullets({ items, dark = false }: { items: ReactNode[]; dark?: boolean }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {items.map((item, i) => (
        <li
          key={i}
          className={`flex gap-3.5 text-[17px] leading-[1.6] ${dark ? "text-white/75" : "text-smoke"}`}
        >
          <span aria-hidden="true" className="mt-[13px] h-px w-3.5 shrink-0 bg-olive" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Rule() {
  return <span aria-hidden="true" className="block h-px w-12 bg-olive" />;
}

// "Up to 6 guests", or "3 guests only" for the smallest groups.
function groupLabel(n: number): string {
  return n <= 3 ? `${n} guests only` : `Up to ${n} guests`;
}

const NUMBER_WORDS = ["", "one", "two", "three", "four", "five", "six"];

const BOOKING_STEPS = [
  {
    Icon: MessageCircle,
    title: "Send a message",
    text: "Use the form, WhatsApp or email. Tarang replies personally within 48 hours.",
  },
  {
    Icon: FileText,
    title: "Get your itinerary",
    text: "The full plan, with lodge details, every cost and the payment terms.",
  },
  {
    Icon: ShieldCheck,
    title: "Pay 50% to confirm",
    text: "Your seat is held. We then hold the rooms and buy the park permits in your name.",
  },
  {
    Icon: Luggage,
    title: "Balance 45 days out",
    text: "The rest is due 45 days before departure. Then we send everything you need to know.",
  },
];

export default function DestinationExpeditionPage({
  dest,
  quote,
  others,
  today,
}: Props) {
  const { name, page } = dest;
  const tripTitle = dest.tripName ?? name;
  // Detail pages show bookable departures only; sold-out ones stay off the
  // page (the listing still shows them, with a waitlist link).
  const departures = openDepartures(dest);
  // The departure the page leads with: the first open one by date.
  const primary = departures[0];
  const open = primary;
  const bookBy = open ? bookByLabel(open, today) : undefined;
  const otherDeps = departures.slice(1);

  const maxGuests =
    departures.length > 0
      ? Math.max(...departures.map((d) => d.maxParticipants))
      : Math.max(1, ...dest.departures.map((d) => d.maxParticipants));
  const group = groupLabel(maxGuests);
  const stay = page.facts.find((f) => f.label === "Accommodation")?.value;
  const ctaLabel = open ? "Hold a seat" : "Send an enquiry";
  const seatsNote = "Seats open";

  const pageUrl = `${SITE_URL}/destinations/${dest.slug}`;
  const pageTitle = productName(name);
  const pageDescription =
    page.metaLead +
    (open ? ` Next departure: ${formatDateRange(open)}.` : "") +
    " Limited seats.";

  const subject = open
    ? `${productName(name)}, ${formatDateRange(open)}`
    : productName(name);
  const whatsappHref =
    `${WHATSAPP_URL}?text=` +
    encodeURIComponent(
      open
        ? `Hi, I'm interested in the ${name} expedition (${formatDateRange(open)}).`
        : `Hi, I'm interested in the next ${name} expedition.`,
    );

  const { event } = page;
  // One schema.org TouristTrip per page: the itinerary, the provider and one
  // Offer per open departure. No price; it is on enquiry.
  const itineraryDays = primary?.itinerary ?? page.itinerary;
  // The park. TouristTrip has no `location`, so each Offer carries it as
  // areaServed.
  const place = {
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
  };
  const tripJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${pageUrl}#trip`,
    name: productName(name),
    description: pageDescription,
    image: page.ogImage,
    url: pageUrl,
    provider: ORGANIZATION_REF,
    // Matches the "Who is this for?" copy on the page.
    touristType: ["Wildlife photographers", "Wildlife enthusiasts"],
    itinerary: {
      "@type": "ItemList",
      numberOfItems: itineraryDays.length,
      itemListElement: itineraryDays.map((d, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${d.day}: ${d.title}`,
        description: d.items.map((it) => it.text.replace(/\.$/, "")).join(". ") + ".",
      })),
    },
    ...(departures.length > 0
      ? {
          offers: departures.map((dep) => ({
            "@type": "Offer",
            name: `${productName(name)}, ${formatDateRange(dep)}`,
            availability: "https://schema.org/LimitedAvailability",
            url: `${pageUrl}#${dep.id}`,
            validFrom: event.enquiriesOpen,
            areaServed: place,
            availabilityStarts: `${dep.startDate}T${event.startTime}`,
            availabilityEnds: `${dep.endDate}T${event.endTime}`,
          })),
        }
      : {}),
  };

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
      { "@type": "ListItem", position: 2, name: page.fullLocation, item: pageUrl },
    ],
  };

  // Key facts band: When, Length, Group, Arrive via, then Book by (or the
  // safari count when there is no Book by date).
  const keyFacts = [
    ...(primary
      ? [
          { label: "When", value: formatDateRangeLong(primary) },
          { label: "Length", value: formatDuration(primary) },
        ]
      : []),
    { label: "Group", value: group },
    { label: "Arrive via", value: page.arriveVia },
    ...(bookBy
      ? [{ label: "Book by", value: bookBy }]
      : primary
        ? [{ label: "Safaris", value: formatSafaris(primary, dest) }]
        : []),
  ];

  const cardRows = [
    { label: "Group", value: group },
    ...(primary ? [{ label: "Safaris", value: formatSafaris(primary, dest) }] : []),
    ...(stay ? [{ label: "Stay", value: stay }] : []),
    { label: "Price", value: "On enquiry" },
    { label: "To confirm", value: "50% deposit" },
    ...(bookBy && open?.bookBy
      ? [{ label: "Book by", value: formatLongDate(open.bookBy) }]
      : []),
  ];

  // Journey rows, labelled from the primary departure's own dates.
  const days = primary ? tripDays(primary) : 0;
  const journey = primary
    ? [
        {
          label: `Day 1 · ${formatDayDate(primary.startDate)}`,
          ...page.journey.first,
        },
        ...(days > 2
          ? [
              {
                label: days === 3 ? "Day 2" : `Days 2 to ${days - 1}`,
                ...page.journey.middle,
              },
            ]
          : []),
        {
          label: `Day ${days} · ${formatDayDate(primary.endDate)}`,
          ...page.journey.last,
        },
      ]
    : [];

  const seatsLine =
    maxGuests <= 3
      ? `Only ${NUMBER_WORDS[maxGuests]} seats on this expedition.`
      : `Up to ${NUMBER_WORDS[maxGuests] ?? maxGuests} guests on this expedition.`;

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
            __html: jsonLdGraph([tripJsonLd, breadcrumbJsonLd]),
          }}
        />
      </PageMeta>

      {/* HERO: runs under the transparent site navbar */}
      <header className="relative flex min-h-[780px] flex-col justify-end overflow-hidden bg-charcoal">
        <Image
          priority
          src={page.hero.image}
          alt={page.hero.alt}
          fill
          sizes="100vw"
          style={{ objectPosition: page.hero.position }}
          className="animate-slow-zoom object-cover motion-reduce:animate-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.78)_0%,rgba(8,8,8,0)_24%,rgba(8,8,8,0)_30%,rgba(8,8,8,0.92)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,8,0.8)_0%,rgba(8,8,8,0.5)_45%,rgba(8,8,8,0)_75%)]"
        />
        <div
          className={`${container} relative z-[2] flex flex-wrap items-end justify-between gap-10 pb-16 pt-[140px]`}
        >
          <div className="flex w-full min-w-0 max-w-[780px] flex-col gap-[26px]">
            <nav aria-label="Breadcrumb" className="text-[15px] text-white/70">
              <Link
                href="/destinations"
                className={`text-white/85 underline underline-offset-[3px] hover:text-white ${focusDual}`}
              >
                Expeditions
              </Link>{" "}
              <span aria-hidden="true">/</span> {name}
            </nav>
            <h1 className="m-0 flex flex-col gap-3.5 font-normal">
              <span className="font-display text-[clamp(52px,6.4vw,96px)] font-medium leading-none tracking-[-0.015em] text-white">
                {tripTitle}
              </span>
              <span className="font-display text-[clamp(22px,2.2vw,30px)] italic leading-[1.2] text-white/85">
                {name}
                {primary && <> · {formatDateRangeLong(primary)}</>}
              </span>
            </h1>
            <p className="m-0 max-w-[580px] font-display text-[clamp(19px,1.7vw,22px)] leading-[1.45] text-white/85">
              {page.hero.lead}
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="#book" className={btnSolid}>
                {ctaLabel} <Arrow />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={btnGhost}
              >
                Ask on WhatsApp <Arrow />
              </a>
            </div>
          </div>
          <p className="m-0 text-sm tracking-[0.08em] text-white/70">
            {page.hero.credit} · Photograph by Tarang Hirani
          </p>
        </div>
      </header>

      {/* KEY FACTS */}
      <section aria-label="Key facts" className="border-t border-white/[0.08] bg-charcoal">
        <dl
          className={`${container} m-0 grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-8 py-10`}
        >
          {keyFacts.map((f) => (
            <div key={f.label} className="flex flex-col gap-2">
              <dt className="text-base text-white/70">{f.label}</dt>
              <dd className="m-0 font-display text-[22px] leading-[1.3] text-white">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* SECTION MENU: sticks to the top, below the site navbar while it
          shows (--nav-offset, set by components/Navbar). */}
      <div className="sticky top-[var(--nav-offset,0px)] z-20 border-b border-charcoal/[0.12] bg-white transition-[top] duration-500 motion-reduce:transition-none">
        <div
          className={`${container} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-2.5`}
        >
          <nav aria-label="On this page" className="flex flex-wrap gap-x-7 gap-y-1">
            {[
              ["#overview", "Overview"],
              ["#highlights", "Highlights"],
              ["#journey", "The journey"],
              ["#book", "Dates and booking"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className={`inline-flex min-h-[44px] items-center text-base text-smoke transition-colors duration-300 hover:text-charcoal ${focusDual}`}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-5">
            {primary && (
              <span className="text-base text-charcoal">
                {formatDateRange(primary)}{" "}
                <span className="text-smoke">· {seatsNote}</span>
              </span>
            )}
            <a
              href="#book"
              className={`group inline-flex min-h-12 items-center gap-2.5 bg-charcoal px-[22px] py-3 text-base font-medium text-white transition-colors duration-300 hover:bg-olive-dark ${focusDual}`}
            >
              {ctaLabel} <Arrow />
            </a>
          </div>
        </div>
      </div>

      {/* OVERVIEW, HIGHLIGHTS, IS THIS RIGHT FOR YOU, beside the booking card */}
      <section id="overview" className="scroll-mt-[72px] bg-paper">
        <div
          className={`${container} flex flex-wrap items-start gap-x-20 gap-y-16 py-24 md:py-[120px]`}
        >
          <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-24">
            <div className="flex flex-col gap-7">
              <Rule />
              <h2 className="m-0 font-display text-[clamp(34px,3.6vw,50px)] font-normal leading-[1.15] tracking-[-0.01em]">
                {page.overview.heading}{" "}
                <span className="italic text-smoke">
                  {page.overview.headingItalic}
                </span>
              </h2>
              {page.overview.paragraphs.map((p) => (
                <p key={p} className="m-0 text-lg leading-[1.65] text-smoke">
                  {p}
                </p>
              ))}
            </div>

            <div id="highlights" className="flex scroll-mt-24 flex-col gap-10">
              <h2 className="m-0 font-display text-[clamp(34px,3.6vw,50px)] font-medium leading-[1.1] tracking-[-0.01em]">
                Highlights
              </h2>
              <Highlights items={dest.highlights} />
              <div className="mt-6 flex flex-col gap-5">
                <h3 className="m-0 font-display text-[clamp(26px,2.4vw,32px)] font-medium leading-[1.2]">
                  Is this journey right for you?
                </h3>
                <div className="flex flex-col border-t border-charcoal/15">
                  <LeafAccordion title="Who is this for?" headingLevel={4} defaultOpen>
                    <p className="m-0 text-lg leading-[1.65] text-charcoal">
                      This expedition is open to wildlife enthusiasts and
                      photographers who want to understand field craft.
                    </p>
                  </LeafAccordion>
                  <LeafAccordion title="What can you expect?" headingLevel={4}>
                    <p className="m-0 text-lg leading-[1.65] text-charcoal">
                      {page.expect.lead}
                    </p>
                    <Bullets items={page.expect.items} />
                  </LeafAccordion>
                  <LeafAccordion title="Good to know" headingLevel={4}>
                    <Bullets items={page.goodToKnow} />
                  </LeafAccordion>
                </div>
              </div>
            </div>
          </div>

          {/* BOOKING CARD */}
          <aside
            aria-label="Book this expedition"
            className="box-border flex max-w-[440px] flex-[1_1_340px] flex-col gap-[22px] self-start border border-charcoal/[0.12] bg-white p-7 transition-[top] duration-500 motion-reduce:transition-none sm:p-9 lg:sticky lg:top-[calc(var(--nav-offset,0px)+6rem)]"
          >
            <div className="flex flex-col gap-1.5">
              <span className="font-display text-[30px] font-medium leading-[1.15]">
                {primary ? formatDateRangeLong(primary) : "No upcoming dates"}
              </span>
              {primary && (
                <span className="text-[17px] text-smoke">
                  {name} · {formatDuration(primary)} ·{" "}
                  <span className="text-olive-dark">{seatsNote}</span>
                </span>
              )}
            </div>
            <dl className="m-0 flex flex-col text-base">
              {cardRows.map((r) => (
                <div
                  key={r.label}
                  className="flex justify-between gap-4 border-t border-charcoal/10 py-3.5"
                >
                  <dt className="text-smoke">{r.label}</dt>
                  <dd className="m-0 text-right text-charcoal">{r.value}</dd>
                </div>
              ))}
            </dl>
            {otherDeps.length > 0 && (
              <div className="flex flex-col gap-1 border-t border-charcoal/10 pt-3.5">
                <span className="text-base text-smoke">Other dates</span>
                <ul className="m-0 flex list-none flex-col p-0">
                  {otherDeps.map((dep) => (
                    <li
                      id={dep.id}
                      key={dep.id}
                      className="flex scroll-mt-40 flex-wrap items-center justify-between gap-x-4 text-base"
                    >
                      <span>
                        {formatDateRange(dep)}
                        <span className="text-smoke"> · Seats open</span>
                      </span>
                      <a
                        href="#book"
                        className={`inline-flex min-h-[44px] items-center ${inlineLink}`}
                      >
                        Enquire
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-col gap-2.5">
              <a href="#book" className={btnDark}>
                {ctaLabel} <Arrow />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${btnLine} justify-center`}
              >
                Ask on WhatsApp
              </a>
            </div>
            <div className="flex items-center gap-3.5 border-t border-charcoal/10 pt-[18px]">
              <span className="relative h-[52px] w-[52px] shrink-0 overflow-hidden rounded-full bg-[#e4e1da]">
                <Image
                  src={HOME_IMAGES.host.publicId}
                  alt=""
                  fill
                  loader={cloudinaryLoader}
                  sizes="52px"
                  className="object-cover object-[50%_20%]"
                />
              </span>
              <span className="text-[15px] leading-[1.5] text-smoke">
                Tarang reads every message himself and replies within 48 hours.
              </span>
            </div>
          </aside>
        </div>
      </section>

      {/* THE SHAPE OF THE JOURNEY */}
      <section id="journey" className="scroll-mt-[72px] bg-white">
        <div className={`${container} flex flex-col gap-12 py-24 md:py-32`}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className={h2}>
              The shape <span className="font-normal italic">of the journey.</span>
            </h2>
            <p className="m-0 max-w-[420px] text-[17px] leading-[1.65] text-smoke">
              The forest sets the pace, so timings shift with the light and the
              animals. Your full day-by-day plan comes with your itinerary.
            </p>
          </div>
          {journey.length > 0 && (
            <ol className="m-0 list-none border-b border-charcoal/15 p-0">
              {journey.map((step) => (
                <li key={step.label} className="border-t border-charcoal/15">
                  <FadeIn className="flex flex-wrap gap-x-12 gap-y-4 py-9">
                    <span className="flex-[0_0_180px] font-display text-[22px] text-olive-dark">
                      {step.label}
                    </span>
                    <div className="flex max-w-[760px] flex-[1_1_420px] flex-col gap-2.5">
                      <h3 className="m-0 font-display text-[28px] font-medium leading-[1.2]">
                        {step.title}
                      </h3>
                      <p className="m-0 text-[17px] leading-[1.65] text-smoke">
                        {step.text}
                      </p>
                    </div>
                  </FadeIn>
                </li>
              ))}
            </ol>
          )}
          <div className="flex flex-col gap-5">
            <h3 className="m-0 font-display text-2xl font-medium">
              A day in the forest, roughly
            </h3>
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-6 p-0">
              {page.dayRhythm.map((r) => (
                <li
                  key={r.time + r.label}
                  className="flex flex-col gap-1.5 border-t border-charcoal/15 pt-[18px]"
                >
                  <span className="font-display text-2xl leading-none text-olive-dark">
                    {r.time}
                  </span>
                  <span className="text-base text-smoke">{r.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PHOTOGRAPHY */}
      <section aria-labelledby="learn-heading" className="bg-charcoal text-white">
        <div
          className={`${container} flex flex-wrap items-center gap-x-24 gap-y-14 py-24 md:py-32`}
        >
          <div className="flex flex-[1_1_460px] flex-col gap-[26px]">
            <h2 id="learn-heading" className={`${h2} text-white`}>
              {page.camera.heading}{" "}
              <span className="font-normal italic">{page.camera.headingItalic}</span>
            </h2>
            <p className="m-0 font-display text-[21px] leading-[1.5] text-white/85">
              {page.camera.lead}
            </p>
            <Bullets items={page.camera.items} dark />
          </div>
          <figure className="m-0 flex flex-[1_1_420px] flex-col gap-3.5">
            <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#1b1a17]">
              <Image
                src={page.camera.image}
                alt={page.camera.alt}
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </span>
            <figcaption className="text-sm tracking-[0.06em] text-white/60">
              {page.camera.caption} · Photograph by Tarang Hirani
            </figcaption>
          </figure>
        </div>
      </section>

      {/* GUEST WORDS AND YOUR HOST */}
      <section aria-label="Guest words and your host" className="bg-white">
        <div className={`${container} flex flex-col gap-28 py-24 md:py-32`}>
          {quote && (
            <FadeIn>
              <figure className="m-0 mx-auto flex max-w-[960px] flex-col items-center gap-7 text-center">
                <span
                  aria-hidden="true"
                  className="font-display text-[72px] leading-[0.5] text-olive-dark"
                >
                  &ldquo;
                </span>
                <blockquote className="m-0 font-display text-[clamp(26px,3vw,40px)] italic leading-[1.3] text-charcoal">
                  {quote.short}
                </blockquote>
                <figcaption className="text-[17px] text-charcoal">
                  {quote.name} ·{" "}
                  <span className="italic text-smoke">
                    {quote.place}, {quote.when}
                  </span>
                </figcaption>
                <Link href="/testimonials" className={arrowLink}>
                  Read every guest story <Arrow />
                </Link>
              </figure>
            </FadeIn>
          )}
          <div className="flex flex-wrap items-center gap-x-20 gap-y-14">
            <FadeIn className="relative aspect-[4/5] w-full max-w-[460px] flex-[1_1_340px] overflow-hidden bg-[#e4e1da]">
              <Image
                src={HOME_IMAGES.host.publicId}
                alt={HOME_IMAGES.host.alt}
                fill
                loader={cloudinaryLoader}
                sizes="(min-width: 1024px) 460px, 100vw"
                className="object-cover object-[50%_20%]"
              />
            </FadeIn>
            <FadeIn className="flex flex-[1_1_440px] flex-col gap-6">
              <h2 className={h2}>Hosted by Tarang Hirani.</h2>
              <p className="m-0 font-display text-[21px] leading-[1.45]">
                Tarang reads the forest, so you can simply be in it.
              </p>
              <p className="m-0 text-[17px] leading-[1.65] text-smoke">
                He has spent more than twelve years with a camera in the forests
                of central India and the plains of East Africa, and his
                photography won an INW Awards prize in 2026. He leads every
                Asili expedition in person.
              </p>
              <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-5 border-t border-charcoal/[0.12] pt-6">
                {[
                  ["12+", "Years in the field"],
                  ["2026", "INW Awards winner"],
                  ["48 hrs", "Personal reply"],
                ].map(([value, label]) => (
                  <div key={label} className="flex flex-col-reverse justify-end gap-1">
                    <dt className="text-[15px] text-smoke">{label}</dt>
                    <dd className="m-0 font-display text-[32px] leading-none">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <Link href="/gallery" className={`${arrowLink} self-start`}>
                See the work <Arrow />
              </Link>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* HOLD YOUR SEAT */}
      <section id="book" className="scroll-mt-[72px] bg-paper">
        <div className={`${container} flex flex-col gap-[72px] py-24 md:py-32`}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex max-w-[680px] flex-col gap-5">
              <Rule />
              <h2 className={h2}>Hold your seat.</h2>
            </div>
            <p className="m-0 max-w-[440px] text-[17px] leading-[1.65] text-smoke">
              {seatsLine}
              {bookBy && open?.bookBy
                ? ` Bookings close on ${formatLongDate(open.bookBy)}.`
                : ""}{" "}
              Sending this form simply starts the conversation.
            </p>
          </div>
          <div className="flex flex-wrap items-start gap-x-20 gap-y-14">
            <BookingForm
              title={`${tripTitle} · ${name}`}
              dates={open ? formatDateRangeLong(open) : "Next dates"}
              subject={subject}
              maxGuests={maxGuests}
            />
            <div className="flex flex-[1_1_360px] flex-col gap-5">
              <span className="font-display text-2xl font-medium">
                Prefer to talk first?
              </span>
              <div className="flex flex-col gap-2.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={btnLine}
                >
                  WhatsApp {PHONE_NUMBER_DISPLAY}
                </a>
                <a href={EMAIL_MAILTO} className={btnLine}>
                  {EMAIL}
                </a>
              </div>
            </div>
          </div>
          <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-8 p-0">
            {BOOKING_STEPS.map(({ Icon, title, text }) => (
              <li
                key={title}
                className="flex flex-col gap-2.5 border-t border-charcoal/15 pt-[22px]"
              >
                <span
                  aria-hidden="true"
                  className="flex h-[52px] w-[52px] items-center justify-center border border-olive-dark/30 text-olive-dark"
                >
                  <Icon size={24} strokeWidth={1.5} />
                </span>
                <h3 className="m-0 font-display text-[21px] font-medium">{title}</h3>
                <p className="m-0 text-base leading-[1.6] text-smoke">{text}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-5">
            <h3 className="m-0 font-display text-[clamp(26px,2.4vw,32px)] font-medium">
              The details.
            </h3>
            <div className="flex flex-col border-t border-charcoal/15">
              <LeafAccordion title="What is included?" headingLevel={4}>
                <Bullets items={page.included} />
              </LeafAccordion>
              <LeafAccordion title="What is not included?" headingLevel={4}>
                <Bullets items={page.notIncluded} />
              </LeafAccordion>
              <LeafAccordion title="Payment and cancellation" headingLevel={4}>
                <Bullets
                  items={[
                    "A 50% deposit confirms your seat.",
                    "The balance is due 45 days before departure.",
                    "Booking within 45 days of departure? The full amount is due at booking.",
                    "Bank details come with your itinerary.",
                    <>
                      Cancellations follow our{" "}
                      <Link href="/terms#bookings" className={inlineLink}>
                        Terms &amp; Conditions
                      </Link>
                      . Please read them before you pay.
                    </>,
                  ]}
                />
              </LeafAccordion>
            </div>
          </div>
        </div>
      </section>

      {/* OTHER EXPEDITIONS */}
      {others.length > 0 && (
        <section aria-labelledby="more-heading" className="bg-white">
          <div className={`${container} flex flex-col gap-12 py-24 md:py-[120px]`}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2
                id="more-heading"
                className="m-0 font-display text-[clamp(34px,3.4vw,48px)] font-medium leading-[1.1]"
              >
                Other expeditions{" "}
                <span className="font-normal italic">this season.</span>
              </h2>
              <Link href="/destinations" className={arrowLink}>
                All expeditions <Arrow />
              </Link>
            </div>
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-10 p-0">
              {others.map((t) => (
                <li key={t.slug}>
                  <TripCard trip={t} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* CLOSING BAND */}
      <section
        aria-labelledby="cta-heading"
        className="relative overflow-hidden bg-forest text-white"
      >
        <Image
          src={HOME_IMAGES.guestWords.publicId}
          alt=""
          fill
          loader={cloudinaryLoader}
          sizes="100vw"
          className="object-cover object-[50%_75%] opacity-[0.22] mix-blend-luminosity"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-forest/60" />
        <FadeIn className="relative mx-auto box-border flex max-w-[1080px] flex-col items-center gap-8 px-6 py-28 text-center md:px-10 md:py-[150px]">
          <h2
            id="cta-heading"
            className="m-0 font-display text-[clamp(36px,4.2vw,60px)] font-medium leading-[1.08] tracking-[-0.01em] text-white"
          >
            {page.closing}
          </h2>
          <p className="m-0 max-w-[580px] font-display text-[21px] leading-[1.45] text-white/80">
            One message is enough. We take care of the lodges, the permits and
            the days in between.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-4">
            <a href="#book" className={btnSolid}>
              {ctaLabel} <Arrow />
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={btnGhost}
            >
              Message on WhatsApp <Arrow />
            </a>
          </div>
          <p className="m-0 text-[15px] text-white/70">
            {EMAIL} · {PHONE_NUMBER_DISPLAY} · We reply personally within 48
            hours
          </p>
        </FadeIn>
      </section>
    </div>
  );
}
