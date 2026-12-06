import Link from "next/link";
import { Arrow, ctaType } from "../ui/cta";
import { container, focusLight, h2 } from "./styles";

export interface DepartureRow {
  id: string;
  dates: string; // "3–7 Feb 2027"
  destinationName: string;
  destinationSlug: string;
  note: string;
  soldOut: boolean;
  maxParticipants: number;
}

const rowCta = `group inline-flex min-h-[44px] items-center gap-2 border px-[22px] py-3.5 ${ctaType} transition-colors duration-300`;

export default function SeasonDepartures({
  title,
  rows,
}: {
  title: string;
  rows: DepartureRow[];
}) {
  if (rows.length === 0) return null;
  return (
    <section
      id="departures"
      aria-labelledby="departures-heading"
      className="scroll-mt-20 bg-parchment text-charcoal"
    >
      <div className={`${container} flex flex-col gap-12 py-24 md:py-32`}>
        <h2 id="departures-heading" className={h2}>
          {title}
        </h2>
        <ul className="flex flex-col border-t border-charcoal/15">
          {rows.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-center gap-x-12 gap-y-4 border-b border-charcoal/15 py-9"
            >
              <span className="font-display text-[22px] md:basis-[190px]">{r.dates}</span>
              <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1.5">
                <h3 className="font-display text-[26px] font-semibold">
                  <Link
                    href={`/destinations/${r.destinationSlug}`}
                    className={`hover:text-bark ${focusLight}`}
                  >
                    {r.destinationName}
                  </Link>
                </h3>
                {r.note && <p className="text-[15px] text-smoke">{r.note}</p>}
              </div>
              <span
                className={`text-sm font-medium uppercase tracking-[0.18em] ${r.soldOut ? "text-smoke" : "text-bark"}`}
              >
                {r.soldOut ? "Sold out" : `Up to ${r.maxParticipants} guests`}
              </span>
              {r.soldOut ? (
                <Link
                  href={`/destinations/${r.destinationSlug}`}
                  aria-label={`Join the waitlist for ${r.destinationName}, ${r.dates}`}
                  className={`${rowCta} border-charcoal/30 text-smoke hover:border-charcoal hover:text-charcoal ${focusLight}`}
                >
                  Join the waitlist <Arrow />
                </Link>
              ) : (
                <a
                  href="#enquire"
                  aria-label={`Enquire about ${r.destinationName}, ${r.dates}`}
                  className={`${rowCta} border-charcoal text-charcoal hover:bg-charcoal hover:text-white ${focusLight}`}
                >
                  Enquire <Arrow />
                </a>
              )}
            </li>
          ))}
        </ul>
        <p className="text-sm text-smoke">
          Prices on request. Every itinerary is sent personally, with lodge
          details and payment terms.
        </p>
      </div>
    </section>
  );
}
