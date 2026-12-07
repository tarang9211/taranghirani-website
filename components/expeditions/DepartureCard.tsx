import Link from "next/link";
import { Calendar, Moon, Users } from "lucide-react";
import { buttonDarkSmall, focusDual } from "./styles";

export interface DepartureCardData {
  id: string;
  destinationName: string;
  tripName?: string;
  destinationSlug: string;
  dates: string; // formatDateRangeLong(dep)
  nights: number; // tripNights(dep)
  maxParticipants: number;
  seasonNote?: string;
  soldOut: boolean;
}

// One departure (an "experience"), as the season card in the design: paper
// card, sold-out band across the top, title and park, one row of facts, and a
// footer with the status and "Hold a seat". A sold-out card has no footer:
// the design's waitlist target does not exist yet (missing-data row 13).
export default function DepartureCard({
  data,
  title,
  linkTitle = false,
  holdHref,
  onHold,
  anchorId,
}: {
  data: DepartureCardData;
  // What the card heading shows: the trip on the listing, the dates on a trip page.
  title: "destination" | "dates";
  // Link the heading to the destination page (listing only).
  linkTitle?: boolean;
  holdHref: string;
  onHold?: () => void;
  anchorId?: string;
}) {
  const onListing = title === "destination";
  const tripTitle = data.tripName ?? data.destinationName;
  const heading = onListing ? tripTitle : data.dates;
  // The park under a trip name ("Beyond the Ken" / "Panna").
  const place = onListing && data.tripName ? data.destinationName : undefined;
  const headingId = `dep-${data.destinationSlug}-${data.id}`;

  const facts = [
    ...(onListing ? [{ Icon: Calendar, text: data.dates }] : []),
    {
      Icon: Moon,
      text: `${data.nights} ${data.nights === 1 ? "night" : "nights"}`,
    },
    {
      Icon: Users,
      text: `Up to ${data.maxParticipants} ${data.maxParticipants === 1 ? "guest" : "guests"}`,
    },
  ];

  const headingInner = (
    <>
      <span className="font-display text-[26px] font-medium leading-[1.15]">
        {heading}
        {linkTitle && (
          <>
            {" "}
            <span
              aria-hidden="true"
              className="inline-block text-[18px] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            >
              &rarr;
            </span>
          </>
        )}
      </span>
      {place && <span className="text-base text-smoke">{place}</span>}
    </>
  );

  return (
    <article
      id={anchorId}
      aria-labelledby={headingId}
      className="flex h-full scroll-mt-40 flex-col bg-paper"
    >
      {data.soldOut && (
        <p className="bg-rust px-8 py-3 text-[15px] font-semibold text-white">
          Sold out
        </p>
      )}
      <div className="flex flex-1 flex-col gap-6 px-8 py-9">
        <h3 id={headingId} className="m-0">
          {linkTitle ? (
            <Link
              href={`/destinations/${data.destinationSlug}`}
              className={`group flex flex-col gap-1.5 text-charcoal ${focusDual}`}
            >
              {headingInner}
            </Link>
          ) : (
            <span className="flex flex-col gap-1.5 text-charcoal">
              {headingInner}
            </span>
          )}
        </h3>

        <ul className="flex flex-wrap gap-x-[22px] gap-y-2.5 text-[15px] text-smoke">
          {facts.map(({ Icon, text }) => (
            <li key={text} className="inline-flex items-center gap-1.5">
              <Icon
                aria-hidden="true"
                size={18}
                strokeWidth={1.5}
                className="shrink-0 text-olive-dark"
              />
              {text}
            </li>
          ))}
        </ul>

        {!data.soldOut && (
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/10 pt-6">
            <span className="text-[15px] text-olive-dark">Seats open</span>
            <a
              href={holdHref}
              onClick={onHold}
              aria-label={`Hold a seat on ${tripTitle}, ${data.dates}`}
              className={buttonDarkSmall}
            >
              Hold a seat
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
