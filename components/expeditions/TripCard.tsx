import Image from "next/image";
import Link from "next/link";
import { cardImageLoader, focusDual } from "./styles";

export interface TripCardData {
  slug: string;
  name: string;
  tripName?: string;
  image: string; // the trip's hero photograph
  imageAlt: string;
  imagePosition: string; // CSS object-position
  // formatDateRange() of primaryDeparture(); absent when no departure is visible.
  nextDates?: string;
}

const landscape = cardImageLoader("16:10");

// "Other expeditions this season" card: wide photo, title, park and dates.
export default function TripCard({ trip }: { trip: TripCardData }) {
  return (
    <Link
      href={`/destinations/${trip.slug}`}
      className={`group flex flex-col gap-[18px] text-charcoal ${focusDual}`}
    >
      <span className="relative block aspect-[16/10] overflow-hidden rounded-lg bg-[#e4e1da]">
        <Image
          src={trip.image}
          alt={trip.imageAlt}
          fill
          loader={landscape}
          sizes="(min-width: 768px) 45vw, 100vw"
          style={{ objectPosition: trip.imagePosition }}
          className="object-cover transition-transform duration-[800ms] ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </span>
      <span className="flex items-baseline justify-between gap-4 border-t border-charcoal/10 pt-[18px]">
        <span className="flex flex-col gap-1.5">
          <span className="font-display text-[28px] font-medium leading-[1.1]">
            {trip.tripName ?? trip.name}
          </span>
          <span className="text-[17px]">
            {trip.name}
            {trip.nextDates && (
              <>
                , <span className="italic text-smoke">{trip.nextDates}</span>
              </>
            )}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="text-[20px] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
        >
          &rarr;
        </span>
      </span>
    </Link>
  );
}
