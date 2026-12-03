import Image from "next/image";
import Link from "next/link";
import FadeIn from "../FadeIn";
import { HOME_IMAGES, cloudinaryLoader } from "../../lib/homeImages";
import { arrow, container, focusLight, textCta } from "./styles";

export default function HostIntro() {
  const { host } = HOME_IMAGES;
  return (
    <section id="host" aria-labelledby="host-heading" className="bg-paper text-charcoal">
      <div className={`${container} flex flex-wrap items-center gap-12 py-24 md:gap-[72px] md:py-[140px]`}>
        <div className="relative aspect-[4/5] max-h-[680px] flex-[1_1_360px] overflow-hidden rounded-xl bg-[#e4e1da]">
          <Image
            src={host.publicId}
            alt={host.alt}
            fill
            loader={cloudinaryLoader}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
          />
        </div>
        <FadeIn className="flex flex-[1_1_440px] flex-col gap-6">
          <p className="text-xs font-medium uppercase tracking-eyebrow text-bark">Your host</p>
          <h2
            id="host-heading"
            className="font-display text-[2.125rem] font-medium leading-[1.08] tracking-[-0.01em] md:text-5xl lg:text-[3.375rem]"
          >
            Tarang Hirani
          </h2>
          <p className="font-display text-[21px] leading-normal">
            Tarang reads the forest, so you can simply be in it.
          </p>
          <p className="leading-[1.7] text-smoke">
            More than twelve years in the forests of central India and the
            plains of East Africa, most of them behind a camera. That work won
            an INW Awards prize in 2026. Asili exists to share these places
            with a few people at a time, the way they deserve to be seen.
          </p>
          <p className="leading-[1.7] text-smoke">
            Every message is read personally and answered within 48 hours.
          </p>
          <div className="flex flex-wrap gap-x-10">
            <a href="#enquire" className={`${textCta} text-charcoal hover:text-bark ${focusLight}`}>
              Start a Conversation <span className={arrow}>&rarr;</span>
            </a>
            <Link href="/gallery" className={`${textCta} text-charcoal hover:text-bark ${focusLight}`}>
              See the Work <span className={arrow}>&rarr;</span>
            </Link>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
