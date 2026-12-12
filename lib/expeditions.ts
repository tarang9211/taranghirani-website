// Single source of truth for fixed-date expeditions: a list of destinations
// (data in lib/destinations.json, added via `yarn destination:add`), each
// with its scheduled departures and detail-page copy. Drives the nav
// dropdown, the home page cards, the /destinations listing, and each
// destination's detail page, so they never drift apart.

import destinationsData from "./destinations.json";
import { WHATSAPP_URL } from "./constants";

export const COUNTRY_ORDER = ["India", "Kenya"] as const;
export type Country = (typeof COUNTRY_ORDER)[number];

// Visibility is driven entirely by this manual flag — nothing is computed
// from today's date. "expired" departures disappear from every surface but
// stay in the file as a record of trips that ran.
export type DepartureStatus = "open" | "sold-out" | "expired";

export interface DayPlan {
  day: string;
  title: string;
  items: { time: string; text: string }[];
}

export interface Departure {
  // Stable key: React keys, on-page anchors (#nov-2026), enquiry context.
  id: string;
  startDate: string; // ISO, e.g. "2026-11-26"
  endDate: string; // ISO, e.g. "2026-11-29"
  status: DepartureStatus;
  maxParticipants: number;
  // One line of per-departure flavor, shown on its dates card.
  seasonNote?: string;
  // Overrides for a departure whose length differs from the destination's
  // default. Trip length itself is always computed from the dates.
  safaris?: number;
  itinerary?: DayPlan[];
  // Extra safaris guests can add ("5 safaris, plus 1 on request"). No price.
  safarisOnRequest?: number;
  // ISO date. "Book by" shows on the open dates card until this passes (at
  // build time); the departure itself stays open.
  bookBy?: string;
}

// lucide icon names a highlight may use. Rendered by components/expeditions/Highlights.
export const HIGHLIGHT_ICONS = [
  "bed",
  "bird",
  "binoculars",
  "camera",
  "droplet",
  "history",
  "house",
  "landmark",
  "leaf",
  "mountain",
  "paw-print",
  "sprout",
  "sun",
  "sunrise",
  "trees",
  "users",
  "waves",
] as const;
export type HighlightIcon = (typeof HIGHLIGHT_ICONS)[number];

export interface Highlight {
  icon: HighlightIcon;
  title: string;
  text: string;
}

export interface Destination {
  slug: string; // detail page lives at /destinations/<slug>
  name: string; // "Panna"
  // Trip name shown as the card and hero title ("Beyond the Ken"). Optional:
  // parks without one fall back to `name`.
  tripName?: string;
  country: Country;
  location: string; // "Panna, Madhya Pradesh"
  // One sentence on the listing and trip cards.
  tagline: string;
  // Safaris included, unless a departure overrides it.
  safaris: number;
  // Exactly four titled cards in the trip page's Highlights.
  highlights: Highlight[];
  image: string;
  imageAlt: string;
  departures: Departure[];
  page: DestinationPage;
}

// A heading set as plain words then an italic tail: "When the forest is
// dry, *everything comes to the river.*"
export interface SplitHeading {
  heading: string;
  headingItalic: string;
}

export interface JourneyStep {
  title: string;
  text: string;
}

// Copy for /destinations/<slug>.
export interface DestinationPage {
  fullLocation: string; // "Panna, Madhya Pradesh" — title, h1, breadcrumb
  // Full <title>, brand included, keyword first and 60 characters at most:
  // "Panna Tiger Safari & Photography Tour | Asili Safaris". Also og:title
  // and twitter:title. The on-page heading and schema names are separate.
  seoTitle: string;
  metaLead: string; // meta description, before the next-departure line
  ogImage: string;
  // Town or airport guests travel to ("Khajuraho"), for the key facts.
  arriveVia: string;
  hero: {
    image: string; // full Cloudinary URL
    alt: string;
    position: string; // CSS object-position, "50% 72%"
    credit: string; // "Sunset over the Ken, Panna", before "Photograph by…"
    lead: string; // one sentence under the title
  };
  overview: SplitHeading & { paragraphs: string[] };
  // "What can you expect?": a lead line and bullets.
  expect: { lead: string; items: string[] };
  // The shape of the journey: arrival day, the days between, last day.
  journey: { first: JourneyStep; middle: JourneyStep; last: JourneyStep };
  // "A day in the forest, roughly": 24h times from the itinerary.
  dayRhythm: { time: string; label: string }[];
  // The dark photography band.
  camera: SplitHeading & {
    lead: string;
    items: string[];
    image: string;
    alt: string;
    caption: string; // before "Photograph by Tarang Hirani"
  };
  closing: string; // the closing band's heading
  // Full day-by-day plan with times, sent with the itinerary. A departure
  // with a different length has its own.
  itinerary: DayPlan[];
  included: string[];
  notIncluded: string[];
  goodToKnow: string[];
  // Evergreen rows (Accommodation, Nearest airport, Base, Starts and ends).
  // Accommodation shows as "Stay" on the booking card.
  facts: { label: string; value: string }[];
  price: string;
  // Suggested routing. Kept for the itinerary; not shown on the page.
  gettingThere?: { intro: string; routes: { label: string; text: string }[] };
  // schema.org TouristTrip location and offer timing. Times carry the local
  // UTC offset.
  event: {
    startTime: string; // "12:15:00+05:30", Day 1 arrival
    endTime: string; // "11:30:00+05:30", last-day transfer
    enquiriesOpen: string; // ISO date
    placeName: string;
    addressLocality: string;
    addressRegion: string;
    addressCountry: string; // ISO 3166 alpha-2, "IN"
    latitude: number;
    longitude: number;
  };
}

// Site copy never uses em dashes; fail the build if one slips into the data.
// shortcut: checks destinations.json only, not template strings in .tsx; move to a lint rule if dashes reappear there.
const emDash = JSON.stringify(destinationsData).match(/.{0,40}—.{0,40}/);
if (emDash) throw new Error(`Em dash in lib/destinations.json: "${emDash[0]}"`);

export const DESTINATIONS = destinationsData as Destination[];

// Build-time checks for the fields the templates rely on.
for (const dest of DESTINATIONS) {
  const where = `lib/destinations.json (${dest.slug})`;
  if (!dest.tagline) throw new Error(`${where}: missing tagline`);
  if (!Number.isInteger(dest.safaris) || dest.safaris < 1)
    throw new Error(`${where}: safaris must be a whole number above 0`);
  if (dest.highlights?.length !== 4)
    throw new Error(`${where}: needs exactly 4 highlights`);
  for (const h of dest.highlights) {
    if (!(HIGHLIGHT_ICONS as readonly string[]).includes(h.icon))
      throw new Error(
        `${where}: highlight icon "${h.icon}" is not one of ${HIGHLIGHT_ICONS.join(", ")}`,
      );
  }
  for (const f of dest.page.facts) {
    if (f.label === "Duration" || f.label === "Safaris")
      throw new Error(
        `${where}: remove the "${f.label}" fact; the page generates it from the departures`,
      );
  }
  for (const dep of dest.departures) {
    const at = `${where}, departure ${dep.id}`;
    if (dep.bookBy && !(dep.bookBy < dep.startDate))
      throw new Error(`${at}: bookBy must be before startDate`);
    if (
      dep.safarisOnRequest !== undefined &&
      !(Number.isInteger(dep.safarisOnRequest) && dep.safarisOnRequest > 0)
    )
      throw new Error(`${at}: safarisOnRequest must be a whole number above 0`);
    if (dep.safaris !== undefined && !(Number.isInteger(dep.safaris) && dep.safaris > 0))
      throw new Error(`${at}: safaris must be a whole number above 0`);
  }
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Parse ISO date parts by hand: new Date("YYYY-MM-DD") is UTC midnight, so
// .getDate() shifts a day backwards in timezones west of Greenwich.
function parseISO(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

function addDays(iso: string, days: number): string {
  const { y, m, d } = parseISO(iso);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

// "Nov 26"
export function formatDayDate(iso: string): string {
  const { m, d } = parseISO(iso);
  return `${MONTHS[m - 1]} ${d}`;
}

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// "January 21–24, 2027" — full month names for the one on-page mention that
// should match how people search a specific departure ("january 2027").
export function formatDateRangeLong(dep: Departure): string {
  const s = parseISO(dep.startDate);
  const e = parseISO(dep.endDate);
  if (s.y === e.y && s.m === e.m) {
    return `${MONTHS_LONG[s.m - 1]} ${s.d}–${e.d}, ${s.y}`;
  }
  if (s.y === e.y) {
    return `${MONTHS_LONG[s.m - 1]} ${s.d} – ${MONTHS_LONG[e.m - 1]} ${e.d}, ${s.y}`;
  }
  return `${MONTHS_LONG[s.m - 1]} ${s.d}, ${s.y} – ${MONTHS_LONG[e.m - 1]} ${e.d}, ${e.y}`;
}

// "Nov 26–29, 2026" · "Nov 30 – Dec 3, 2026" · "Dec 30, 2026 – Jan 2, 2027"
export function formatDateRange(dep: Departure): string {
  const s = parseISO(dep.startDate);
  const e = parseISO(dep.endDate);
  if (s.y === e.y && s.m === e.m) {
    return `${MONTHS[s.m - 1]} ${s.d}–${e.d}, ${s.y}`;
  }
  if (s.y === e.y) {
    return `${MONTHS[s.m - 1]} ${s.d} – ${MONTHS[e.m - 1]} ${e.d}, ${s.y}`;
  }
  return `${MONTHS[s.m - 1]} ${s.d}, ${s.y} – ${MONTHS[e.m - 1]} ${e.d}, ${e.y}`;
}

// The full days between arrival and departure — "Nov 27–28" for a Nov 26–29
// trip. Empty string when the trip has no full middle days.
export function middleRange(dep: Departure): string {
  const first = addDays(dep.startDate, 1);
  const last = addDays(dep.endDate, -1);
  if (first > last) return "";
  if (first === last) return formatDayDate(first);
  const f = parseISO(first);
  const l = parseISO(last);
  if (f.y === l.y && f.m === l.m) {
    return `${MONTHS[f.m - 1]} ${f.d}–${l.d}`;
  }
  return `${formatDayDate(first)} – ${formatDayDate(last)}`;
}

export function visibleDepartures(dest: Destination): Departure[] {
  return dest.departures
    .filter((d) => d.status !== "expired")
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

// Open departures only, by start date. The detail pages show just these.
export function openDepartures(dest: Destination): Departure[] {
  return visibleDepartures(dest).filter((d) => d.status === "open");
}

// The departure a trip leads with: the first open one by start date, else
// the first visible one (sold out). Drives the trip-level Duration, Safaris,
// hero line and card facts line. Undefined when every departure has expired.
export function primaryDeparture(dest: Destination): Departure | undefined {
  const visible = visibleDepartures(dest);
  return visible.find((d) => d.status === "open") ?? visible[0];
}

export function activeDestinations(): Destination[] {
  return DESTINATIONS.filter((d) => visibleDepartures(d).length > 0);
}

// Active destinations grouped by country, in display order, skipping empty
// countries. Drives the Expeditions nav dropdown and the listing cards.
export function destinationsByCountry(): {
  country: Country;
  items: Destination[];
}[] {
  const active = activeDestinations();
  return COUNTRY_ORDER.map((country) => ({
    country,
    items: active.filter((d) => d.country === country),
  })).filter((group) => group.items.length > 0);
}

// Nights between arrival and departure, computed from the dates (never
// stored): Nov 26–29 is 3 nights.
export function tripNights(dep: Departure): number {
  const s = parseISO(dep.startDate);
  const e = parseISO(dep.endDate);
  return Math.round(
    (Date.UTC(e.y, e.m - 1, e.d) - Date.UTC(s.y, s.m - 1, s.d)) / 86_400_000,
  );
}

// Days including arrival and departure day: Nov 26–29 is 4 days.
export function tripDays(dep: Departure): number {
  return tripNights(dep) + 1;
}

export function safarisFor(dep: Departure, dest: Destination): number {
  return dep.safaris ?? dest.safaris;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// "4 nights, 5 days"
export function formatDuration(dep: Departure): string {
  return `${plural(tripNights(dep), "night")}, ${plural(tripDays(dep), "day")}`;
}

// "5 safaris" or "5 safaris, plus 1 on request"
export function formatSafaris(dep: Departure, dest: Destination): string {
  const base = plural(safarisFor(dep, dest), "safari");
  return dep.safarisOnRequest
    ? `${base}, plus ${dep.safarisOnRequest} on request`
    : base;
}

// "Dec 25, 2026"
export function formatFullDate(iso: string): string {
  const { y } = parseISO(iso);
  return `${formatDayDate(iso)}, ${y}`;
}

// The Book by date for an open departure, while it is still ahead of `today`
// (ISO; pass the build date). Undefined otherwise.
export function bookByLabel(dep: Departure, today: string): string | undefined {
  if (dep.status !== "open" || !dep.bookBy || dep.bookBy < today) return undefined;
  return formatFullDate(dep.bookBy);
}

// Today's date as ISO, in India time, for build-time date checks.
export function todayISO(): string {
  return new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
}

// WhatsApp link with the waitlist message prefilled.
export function waitlistHref(dest: Destination, dep: Departure): string {
  return (
    `${WHATSAPP_URL}?text=` +
    encodeURIComponent(
      `Hi, I'd like to join the waitlist for ${dest.name}, ${formatDateRange(dep)}.`,
    )
  );
}

// The trip-level facts line on cards, from the primary departure:
// "4 nights, 5 days · 5 safaris, plus 1 on request · Price on enquiry".
// Undefined when no departure is visible.
export function tripFactsLine(dest: Destination): string | undefined {
  const dep = primaryDeparture(dest);
  if (!dep) return undefined;
  return `${formatDuration(dep)} · ${formatSafaris(dep, dest)} · Price on enquiry`;
}

// "December 25, 2026"
export function formatLongDate(iso: string): string {
  const { y, m, d } = parseISO(iso);
  return `${MONTHS_LONG[m - 1]} ${d}, ${y}`;
}
