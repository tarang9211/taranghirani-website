import Image from "next/image";
import Link from "next/link";
import FadeIn from "../FadeIn";
import { Arrow } from "../ui/cta";
import { container, focusLight, h2, textCta } from "./styles";

export interface DestinationCard {
  slug: string;
  name: string;
  location: string;
  image: string;
  imageAlt: string;
}

// Destination images are full Cloudinary URLs in destinations.json; insert a
// portrait crop and width so the grid never downloads the 1920px original.
const destinationLoader = ({ src, width }: { src: string; width: number }) =>
  src.replace(
    /\/upload\/(?:[^/]*(?:f_auto|q_auto|w_\d+)[^/]*\/)?/,
    `/upload/c_fill,g_auto,ar_3:4,f_auto,q_auto,w_${width}/`,
  );

export default function DestinationsGrid({ items }: { items: DestinationCard[] }) {
  if (items.length === 0) return null;
  return (
    <section
      id="destinations"
      aria-labelledby="destinations-heading"
      className="bg-paper text-charcoal"
    >
      <div className={`${container} flex flex-col gap-14 py-24 md:py-[140px]`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="destinations-heading" className={h2}>
            Wild Places, Known by Heart
          </h2>
          <Link href="/destinations" className={`${textCta} text-charcoal hover:text-bark ${focusLight}`}>
            All destinations <Arrow />
          </Link>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((d, i) => (
            <li key={d.slug}>
              <FadeIn delay={i * 100}>
                <Link
                  href={`/destinations/${d.slug}`}
                  className={`group flex flex-col gap-[18px] text-charcoal ${focusLight}`}
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-[#e4e1da]">
                    <Image
                      src={d.image}
                      alt={d.imageAlt}
                      fill
                      loader={destinationLoader}
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </div>
                  <div className="flex items-baseline gap-4">
                    <span aria-hidden="true" className="font-display text-[15px] text-bark">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="font-display text-[26px] font-semibold transition-colors group-hover:text-bark">
                      {d.name}
                    </h3>
                  </div>
                  <span className="text-sm tracking-[0.06em] text-smoke">{d.location}</span>
                </Link>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
