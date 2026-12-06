import Image from "next/image";
import Link from "next/link";
import FadeIn from "../FadeIn";
import { HOME_IMAGES, cloudinaryLoader } from "../../lib/homeImages";
import type { Testimonial } from "../../lib/testimonials";
import Attribution from "../ui/Attribution";
import { Arrow } from "../ui/cta";
import { focusDark, textCta } from "./styles";

// Real guest words only (lib/testimonials.json). Hidden when none are published.
export default function GuestWords({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;
  const [lead, ...rest] = items;

  return (
    <section
      aria-labelledby="guest-words-heading"
      className="relative overflow-hidden bg-charcoal text-white"
    >
      <Image
        src={HOME_IMAGES.guestWords.publicId}
        alt=""
        fill
        loader={cloudinaryLoader}
        sizes="100vw"
        className="object-cover opacity-30"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-charcoal/60" />
      <div className="relative mx-auto flex max-w-[1080px] flex-col items-center gap-10 px-6 py-28 text-center md:px-10 md:py-40">
        <h2 id="guest-words-heading" className="sr-only">
          Guest words
        </h2>
        <FadeIn className="flex flex-col items-center gap-10">
          <span aria-hidden="true" className="font-display text-7xl leading-[0.5] text-sage">
            &ldquo;
          </span>
          <figure className="flex flex-col items-center gap-10">
            <blockquote className="font-display text-[1.625rem] italic leading-[1.35] md:text-4xl lg:text-[2.625rem]">
              {lead.short}
            </blockquote>
            <figcaption>
              <Attribution
                name={lead.name}
                place={lead.place}
                date={lead.when}
                size="featured"
                dark
                className="items-center"
              />
            </figcaption>
          </figure>
        </FadeIn>
        {rest.length > 0 && (
          <div className="mt-10 grid w-full gap-10 border-t border-white/10 pt-12 text-left md:grid-cols-2">
            {rest.map((t) => (
              <figure key={t.id} className="flex flex-col gap-3.5">
                <blockquote className="font-display text-[19px] leading-normal text-white/85">
                  &ldquo;{t.short}&rdquo;
                </blockquote>
                <figcaption>
                  <Attribution name={t.name} place={t.place} date={t.when} size="featured" dark />
                </figcaption>
              </figure>
            ))}
          </div>
        )}
        <Link href="/testimonials" className={`${textCta} text-sage hover:text-white ${focusDark}`}>
          Read the stories <Arrow />
        </Link>
      </div>
    </section>
  );
}
