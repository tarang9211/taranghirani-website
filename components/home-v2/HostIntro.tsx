import { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import FadeIn from "../FadeIn";
import { HOME_IMAGES, cloudinaryLoader } from "../../lib/homeImages";
import { Arrow } from "../ui/cta";
import { container, focusLight, textCta } from "./styles";

// Host photograph beside a short introduction. The home page uses the
// defaults; other pages pass their own heading, copy and links.
export default function HostIntro({
  eyebrow = "Your host",
  heading = "Tarang Hirani",
  body,
  actions,
  imageClassName = "max-h-[680px] flex-[1_1_360px] rounded-xl",
  imagePosition = "object-center",
}: {
  eyebrow?: string | null;
  heading?: string;
  body?: ReactNode;
  actions?: ReactNode;
  imageClassName?: string;
  imagePosition?: string;
}) {
  const { host } = HOME_IMAGES;
  return (
    <section id="host" aria-labelledby="host-heading" className="bg-paper text-charcoal">
      <div className={`${container} flex flex-wrap items-center gap-12 py-24 md:gap-[72px] md:py-[140px]`}>
        <FadeIn className={`relative aspect-[4/5] w-full overflow-hidden bg-[#e4e1da] ${imageClassName}`}>
          <Image
            src={host.publicId}
            alt={host.alt}
            fill
            loader={cloudinaryLoader}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className={`object-cover ${imagePosition}`}
          />
        </FadeIn>
        <FadeIn delay={120} className="flex flex-[1_1_440px] flex-col gap-6">
          {eyebrow && (
            <p className="text-sm font-medium uppercase tracking-eyebrow text-bark">{eyebrow}</p>
          )}
          <h2
            id="host-heading"
            className="font-display text-[2.125rem] font-medium leading-[1.08] tracking-[-0.01em] md:text-5xl lg:text-[3.375rem]"
          >
            {heading}
          </h2>
          <p className="font-display text-[21px] leading-normal">
            Tarang reads the forest, so you can simply be in it.
          </p>
          {body ?? (
            <>
              <p className="leading-[1.7] text-smoke">
                More than twelve years in the forests of central India and the
                plains of East Africa, most of them behind a camera. That work won
                an INW Awards prize in 2026. Asili exists to share these places
                with a few people at a time, the way they deserve to be seen.
              </p>
              <p className="leading-[1.7] text-smoke">
                Every message is read personally and answered within 48 hours.
              </p>
            </>
          )}
          <div className="flex flex-wrap gap-x-10">
            {actions ?? (
              <>
                <a href="#enquire" className={`${textCta} text-charcoal hover:text-bark ${focusLight}`}>
                  Start a conversation <Arrow />
                </a>
                <Link href="/gallery" className={`${textCta} text-charcoal hover:text-bark ${focusLight}`}>
                  See the work <Arrow />
                </Link>
              </>
            )}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
