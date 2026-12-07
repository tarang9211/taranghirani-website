import Image from "next/image";
import Link from "next/link";
import FadeIn from "../FadeIn";
import { cardImageLoader, focusDual } from "./styles";

export interface TripCardData {
  slug: string;
  name: string;
  tripName?: string;
  location: string;
  summary: string;
  image: string;
  imageAlt: string;
  // formatDateRange() of nextDeparture(); absent when no departure is visible.
  nextDates?: string;
}

const portrait = cardImageLoader("4:5");
const landscape = cardImageLoader("16:10");

function CardArrow() {
  return (
    <span
      aria-hidden="true"
      className="inline-block text-[20px] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
    >
      &rarr;
    </span>
  );
}

// "Panna, Apr 7–11, 2027" under a trip name; just the dates when the heading
// is already the park name.
function PlaceLine({ trip }: { trip: TripCardData }) {
  if (!trip.tripName && !trip.nextDates) return null;
  return (
    <span className="text-[17px] leading-[1.4]">
      {trip.tripName && trip.name}
      {trip.tripName && trip.nextDates && ", "}
      {trip.nextDates && (
        <span className="italic text-smoke">{trip.nextDates}</span>
      )}
    </span>
  );
}

// A park (Asili journey). "full" on the listing: portrait photo, title, place
// and dates, summary. "compact" for Other expeditions: wide photo, title,
// place and dates.
export default function TripCard({
  trip,
  delay = 0,
  variant = "full",
}: {
  trip: TripCardData;
  delay?: number;
  variant?: "full" | "compact";
}) {
  const compact = variant === "compact";
  const title = trip.tripName ?? trip.name;

  return (
    <FadeIn delay={delay} className="h-full">
      <Link
        href={`/destinations/${trip.slug}`}
        className={`group flex h-full flex-col text-charcoal ${compact ? "gap-[18px]" : "gap-[22px]"} ${focusDual}`}
      >
        <div
          className={`relative overflow-hidden rounded-lg bg-[#e4e1da] ${compact ? "aspect-[16/10]" : "aspect-[4/5]"}`}
        >
          <Image
            src={trip.image}
            alt={trip.imageAlt}
            fill
            loader={compact ? landscape : portrait}
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-[800ms] ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>

        {compact ? (
          <div className="flex items-baseline justify-between gap-4 border-t border-charcoal/10 pt-[18px]">
            <span className="flex flex-col gap-1.5">
              <h3 className="font-display text-[28px] font-medium leading-[1.1]">
                {title}
              </h3>
              <PlaceLine trip={trip} />
            </span>
            <CardArrow />
          </div>
        ) : (
          <div className="flex flex-col gap-3 border-t border-charcoal/10 pt-5">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-display text-[30px] font-medium leading-[1.1]">
                {title}
              </h3>
              <CardArrow />
            </div>
            <PlaceLine trip={trip} />
            <p className="text-[17px] leading-[1.6] text-smoke">
              {trip.summary}
            </p>
          </div>
        )}
      </Link>
    </FadeIn>
  );
}
