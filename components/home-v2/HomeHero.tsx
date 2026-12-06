import { HOME_IMAGES } from "../../lib/homeImages";
import HeroImage from "../ui/HeroImage";
import { Arrow, buttonOutlineOnDark, buttonSolidOnDark } from "../ui/cta";
import { container, focusDark } from "./styles";

// g_auto keeps the herd in frame in both the wide and the portrait crop.
export default function HomeHero() {
  const { hero, heroCredit } = HOME_IMAGES;

  return (
    <>
      <header className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-charcoal md:min-h-[min(100svh,960px)]">
        <HeroImage
          publicId={hero.publicId}
          alt={hero.alt}
          className="object-[50%_82%] animate-slow-zoom motion-reduce:animate-none"
        />
        {/* Scrim: dark at the top for the nav, darker at the foot for the copy */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.72)_0%,rgba(8,8,8,0)_26%,rgba(8,8,8,0)_42%,rgba(8,8,8,0.9)_100%)]"
        />
        {/* Phones: the copy covers most of the frame, so shade it from a third down */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0)_20%,rgba(8,8,8,0.7)_45%,rgba(8,8,8,0.85)_100%)] md:hidden"
        />
        {/* Wide screens: the copy sits over the subject, so shade the left side */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(8,8,8,0.7)_0%,rgba(8,8,8,0.35)_45%,rgba(8,8,8,0)_70%)] md:block"
        />

        <div
          className={`${container} relative z-10 flex flex-wrap items-end justify-between gap-10 pb-16 pt-32 md:pb-[72px]`}
        >
          <div className="flex max-w-[760px] flex-col gap-7">
            <h1 className="flex flex-col gap-5 opacity-0 animate-fade-up">
              <span className="text-sm font-medium uppercase tracking-eyebrow text-sage">
                Wildlife expeditions in India and Africa
              </span>
              <span className="font-display text-[3.25rem] font-medium leading-[0.96] tracking-[-0.015em] text-white md:text-[5rem] xl:text-[6.5rem]">
                Beyond
                <br />
                the Sighting.
              </span>
            </h1>
            <p className="max-w-[560px] font-display text-[1.1875rem] leading-[1.45] text-white/85 opacity-0 animate-fade-up-delay md:text-2xl">
              Dawn drives, slow breakfasts in the field, and nights by the
              fire. Small, curated journeys into India&rsquo;s tiger forests
              and Africa&rsquo;s great plains, hosted in person, with a
              photographer&rsquo;s eye for light.
            </p>
            <div
              className="mt-2 flex flex-wrap gap-4 opacity-0 animate-fade-up"
              style={{ animationDelay: "0.4s" }}
            >
              <a
                href="#departures"
                className={`${buttonSolidOnDark} ${focusDark}`}
              >
                Explore journeys <Arrow />
              </a>
              <a
                href="#enquire"
                className={`${buttonOutlineOnDark} ${focusDark}`}
              >
                Begin a conversation <Arrow />
              </a>
            </div>
          </div>
          <p className="text-sm uppercase tracking-[0.12em] text-white/60">
            {heroCredit} &middot; Photograph by Tarang Hirani
          </p>
        </div>
      </header>
    </>
  );
}
