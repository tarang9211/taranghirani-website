// The redesigned home page. Not a public URL of its own: proxy.ts serves it
// at "/" when the Edge Config flag `newHome` is on, or for anyone holding the
// preview cookie (/?preview=new-home), and 308s direct /home-v2 visits to "/".
// Asili Private content from the design is held back until that service
// launches. See ARCHITECTURE.md → Feature flags.

import PageMeta from "../components/PageMeta";
import HomeHero from "../components/home-v2/HomeHero";
import TrustStrip, { TrustFact } from "../components/home-v2/TrustStrip";
import Philosophy from "../components/home-v2/Philosophy";
import DayInTheForest from "../components/home-v2/DayInTheForest";
import WhereYouStay from "../components/home-v2/WhereYouStay";
import WhenToGo from "../components/home-v2/WhenToGo";
import DestinationsGrid, {
  DestinationCard,
} from "../components/home-v2/DestinationsGrid";
import SeasonDepartures, {
  DepartureRow,
} from "../components/home-v2/SeasonDepartures";
import GuestWords from "../components/home-v2/GuestWords";
import HostIntro from "../components/home-v2/HostIntro";
import FieldNotes from "../components/home-v2/FieldNotes";
import EnquireSection from "../components/home-v2/EnquireSection";

import {
  activeDestinations,
  formatDateRange,
  visibleDepartures,
} from "../lib/expeditions";
import { featuredTestimonials, Testimonial } from "../lib/testimonials";
import {
  HOME_DESCRIPTION,
  HOME_JSON_LD,
  HOME_PAGE_TITLE,
} from "../lib/homeMeta";
import { jsonLdGraph } from "../lib/jsonLd";

interface Props {
  facts: TrustFact[];
  destinations: DestinationCard[];
  seasonTitle: string;
  departures: DepartureRow[];
  testimonials: Testimonial[];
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

export async function getStaticProps(): Promise<{
  props: Props;
  revalidate: number;
}> {
  const active = activeDestinations();

  const departures: DepartureRow[] = active
    .flatMap((d) =>
      visibleDepartures(d).map((dep) => ({
        id: `${d.slug}-${dep.id}`,
        startDate: dep.startDate,
        dates: formatDateRange(dep),
        destinationName: d.name,
        destinationSlug: d.slug,
        note: dep.seasonNote ?? d.location,
        soldOut: dep.status === "sold-out",
        maxParticipants: dep.maxParticipants,
      })),
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map(({ startDate: _s, ...row }) => row);

  const years = active.flatMap((d) =>
    visibleDepartures(d).map((dep) => Number(dep.startDate.slice(0, 4))),
  );

  const largestGroup = Math.max(
    0,
    ...active.flatMap((d) => d.departures.map((dep) => dep.maxParticipants)),
  );

  const facts: TrustFact[] = [
    { value: "12+", label: "Years in the field" },
    ...(largestGroup > 0
      ? [{ value: String(largestGroup), label: "Guests at most, per group" }]
      : []),
    { value: "1", label: "Host, arrival to departure" },
    { value: "Slow", label: "Unhurried days in the wild", accent: true },
  ];

  return {
    props: {
      facts,
      destinations: active.map((d) => ({
        slug: d.slug,
        name: d.name,
        location: d.location,
        image: d.image,
        imageAlt: d.imageAlt,
      })),
      seasonTitle: seasonTitle(years),
      departures,
      testimonials: featuredTestimonials(3),
    },
    revalidate: 3600,
  };
}

export default function HomeV2({
  facts,
  destinations,
  seasonTitle,
  departures,
  testimonials,
}: Props) {
  return (
    <div className="bg-paper text-charcoal">
      <PageMeta title={HOME_PAGE_TITLE} description={HOME_DESCRIPTION}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdGraph(HOME_JSON_LD) }}
        />
      </PageMeta>
      <HomeHero />
      <TrustStrip facts={facts} />
      <Philosophy />
      <DayInTheForest />
      <WhereYouStay />
      <DestinationsGrid items={destinations} />
      <WhenToGo />
      <SeasonDepartures title={seasonTitle} rows={departures} />
      <GuestWords items={testimonials} />
      <HostIntro />
      <FieldNotes />
      <EnquireSection />
    </div>
  );
}
