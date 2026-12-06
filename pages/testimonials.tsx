import type { GetStaticProps } from "next";
import Image from "next/image";
import Link from "next/link";
import PageMeta from "../components/PageMeta";
import FadeIn from "../components/FadeIn";
import HostIntro from "../components/home-v2/HostIntro";
import FieldNotes from "../components/home-v2/FieldNotes";
import { container, h2 } from "../components/home-v2/styles";
import Attribution, { Sub } from "../components/ui/Attribution";
import HeroImage from "../components/ui/HeroImage";
import {
  Arrow,
  buttonOutlineOnDark,
  buttonSolidOnDark,
  focusDark,
  focusLight,
  textCta,
} from "../components/ui/cta";
import { ORGANIZATION_REF, SITE_URL, WHATSAPP_URL } from "../lib/constants";
import { cloudinaryLoader, cldUrl } from "../lib/homeImages";
import { jsonLdGraph } from "../lib/jsonLd";
import {
  hasTestimonials,
  publishedTestimonials,
  type Testimonial,
} from "../lib/testimonials";

// Photographs (Cloudinary public ids). The two landscapes live in the
// `landscapes` asset folder.
const IMAGES = {
  hero: {
    publicId: "Z9_20261024_173700_TMH_6998_wm_pw0h78",
    alt: "The sun setting low over a wide river, the water lit gold between dark forested banks",
  },
  featured: {
    publicId: "TMH_8165_oqezr1",
    alt: "A forest track running between tall sal trees, lit by low sunrise light",
  },
  contact: "_Z9_20251231_TMH_2311_wm_wyiafz",
};

// The featured story and its pull quote, an exact excerpt of the review.
const FEATURED_ID = "ananya-2026";
const FEATURED_QUOTE = "Panna was truly life changing.";

// Cards for the destinations these stories came from.
const DESTINATIONS = [
  {
    slug: "jim-corbett",
    name: "Jim Corbett",
    region: "Uttarakhand",
    publicId: "TMH_0114-20260426_wm_ukoy6q",
    alt: "A tiger resting on a riverbank in Jim Corbett",
  },
  {
    slug: "panna",
    name: "Panna",
    region: "Madhya Pradesh",
    publicId: "_Z9_20250508_TMH_8461_wm_vwr6rk",
    alt: "A tiger standing in a forest pool in Panna",
  },
];

const PAGE_URL = `${SITE_URL}/testimonials`;
const PAGE_TITLE = "Stories from Our Expeditions";
const PAGE_DESCRIPTION =
  "Stories from people who travelled with Asili Safaris to Jim Corbett and Panna, in their own words. Curated wildlife journeys in India, hosted in person by Tarang Hirani.";
const OG_IMAGE = cldUrl(IMAGES.hero.publicId, "w_1200,h_630,c_fill,f_jpg,q_auto");

// No Review/AggregateRating on purpose: self-serving reviews are ignored by
// search engines and PRODUCT.md forbids implied proof.
const JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: PAGE_TITLE,
    url: PAGE_URL,
    description: PAGE_DESCRIPTION,
    about: ORGANIZATION_REF,
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Stories", item: PAGE_URL },
    ],
  },
];

interface DestinationCardData {
  slug: string;
  name: string;
  region: string;
  publicId: string;
  alt: string;
  stories: number;
}

interface Props {
  featured: Testimonial | null;
  stories: Testimonial[];
  destinations: DestinationCardData[];
}

// Until at least one story is published, next.config.js redirects this
// route to the home page (a redirect cannot be returned from getStaticProps
// at build time). This 404 is the fallback if that redirect is ever removed.
export const getStaticProps: GetStaticProps<Props> = async () => {
  if (!hasTestimonials()) {
    return { notFound: true };
  }
  const all = publishedTestimonials();
  const featured = all.find((t) => t.id === FEATURED_ID) ?? null;
  const countFor = (slug: string) =>
    all.filter((t) => t.workshopHref === `/destinations/${slug}`).length;

  return {
    props: {
      featured,
      stories: all.filter((t) => t.id !== FEATURED_ID),
      destinations: DESTINATIONS.map((d) => ({ ...d, stories: countFor(d.slug) })).filter(
        (d) => d.stories > 0,
      ),
    },
  };
};

const body = "text-[17px] leading-[1.65] text-smoke";
const linkOnLight = `${textCta} self-start text-charcoal hover:text-bark ${focusLight}`;

// Hero copy fades up in sequence after the photograph settles.
const heroFade = "opacity-0 animate-[fade-up_1s_ease-out_forwards] motion-reduce:animate-none motion-reduce:opacity-100";

// The text link to the destination a story came from.
function ExploreLink({ t }: { t: Testimonial }) {
  if (!t.workshopHref) return null;
  return (
    <Link href={t.workshopHref} className={linkOnLight}>
      Explore {t.place} <Arrow />
    </Link>
  );
}

export default function TestimonialsPage({ featured, stories, destinations }: Props) {
  return (
    <div className="bg-paper text-charcoal">
      <PageMeta title={PAGE_TITLE} description={PAGE_DESCRIPTION} image={OG_IMAGE}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdGraph(JSON_LD) }}
        />
      </PageMeta>

      {/* 1. Hero */}
      <header className="relative flex min-h-[640px] flex-col justify-end overflow-hidden bg-charcoal md:min-h-[780px]">
        <HeroImage
          publicId={IMAGES.hero.publicId}
          alt={IMAGES.hero.alt}
          desktopCrop="c_fill,g_center,ar_16:9"
          mobileCrop="c_fill,g_center,ar_3:4"
          className="object-[50%_50%] origin-[50%_60%] animate-slow-zoom motion-reduce:animate-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.72)_0%,rgba(8,8,8,0)_24%,rgba(8,8,8,0)_40%,rgba(8,8,8,0.9)_100%)]"
        />
        {/* Phones: the copy covers most of the frame, so shade it from a third down */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0)_20%,rgba(8,8,8,0.7)_45%,rgba(8,8,8,0.85)_100%)] md:hidden"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(8,8,8,0.72)_0%,rgba(8,8,8,0.35)_45%,rgba(8,8,8,0)_72%)] md:block"
        />
        <div className={`${container} relative z-10 pb-16 pt-32 md:pb-[72px]`}>
          <div className="flex max-w-[780px] flex-col gap-7">
            <h1
              className={`font-display text-[clamp(3.25rem,6vw,5rem)] font-medium leading-[1.04] tracking-[-0.015em] text-white ${heroFade}`}
            >
              In their words.
            </h1>
            <p
              className={`max-w-[580px] font-display text-[clamp(1.1875rem,2vw,1.5rem)] leading-[1.45] text-white/85 ${heroFade}`}
              style={{ animationDelay: "0.2s" }}
            >
              Every journey we lead is hosted in person, with a
              photographer&rsquo;s eye for light. These are the words people
              sent us once they were home, still going through their frames.
            </p>
            <div className={`mt-2 flex flex-wrap gap-4 ${heroFade}`} style={{ animationDelay: "0.4s" }}>
              <a href="#stories" className={`${buttonSolidOnDark} ${focusDark}`}>
                Read the stories <Arrow />
              </a>
              <Link href="/#departures" className={`${buttonOutlineOnDark} ${focusDark}`}>
                Join an Asili journey <Arrow />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Featured story */}
      {featured && (
        <section aria-labelledby="featured-heading" className="bg-paper">
          <div className={`${container} flex flex-wrap items-center gap-12 py-24 md:gap-[72px] md:py-[140px]`}>
            <FadeIn className="relative aspect-[4/5] w-full flex-[1_1_380px] overflow-hidden bg-[#e4e1da]">
              <Image
                src={IMAGES.featured.publicId}
                alt={IMAGES.featured.alt}
                fill
                loader={cloudinaryLoader}
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover object-[50%_45%]"
              />
            </FadeIn>
            <FadeIn delay={120} className="flex flex-[1_1_460px] flex-col gap-7">
              <figure className="flex flex-col gap-7">
                <blockquote className="flex flex-col gap-7">
                  <p
                    id="featured-heading"
                    className="font-display text-[clamp(2rem,4vw,3.25rem)] font-normal italic leading-[1.15]"
                  >
                    &ldquo;{FEATURED_QUOTE}&rdquo;
                  </p>
                  <p className={body}>{featured.full}</p>
                </blockquote>
                <figcaption>
                  <Attribution
                    name={featured.name}
                    place={featured.place}
                    date={featured.when}
                    size="featured"
                  />
                </figcaption>
              </figure>
              {featured.workshopHref && (
                <Link href={featured.workshopHref} className={linkOnLight}>
                  Explore the {featured.place} expedition <Arrow />
                </Link>
              )}
            </FadeIn>
          </div>
        </section>
      )}

      {/* 3. More stories */}
      {stories.length > 0 && (
        <section
          id="stories"
          aria-labelledby="stories-heading"
          className="scroll-mt-20 bg-parchment"
        >
          <div className={`${container} flex flex-col gap-14 py-24 md:py-[140px]`}>
            <FadeIn className="flex flex-wrap items-end justify-between gap-6">
              <h2 id="stories-heading" className={`${h2} max-w-[680px]`}>
                More stories, in full.
              </h2>
              <p className={`max-w-[420px] ${body}`}>
                Every word here comes from someone who has trusted us and
                shared a journey with us.
              </p>
            </FadeIn>
            <ol className="flex flex-col">
              {stories.map((t) => (
                <li
                  key={t.id}
                  id={t.id}
                  className="scroll-mt-24 border-t border-charcoal/10 py-14 last:border-b"
                >
                  <FadeIn>
                    <figure className="flex flex-wrap gap-x-12 gap-y-8">
                      <div className="flex flex-[1_1_260px] flex-col gap-5">
                        <figcaption>
                          <Attribution name={t.name} place={t.place} date={t.when} />
                        </figcaption>
                        <ExploreLink t={t} />
                      </div>
                      <blockquote className="flex max-w-[760px] flex-[2_1_520px] flex-col gap-6">
                        <p className="font-display text-[clamp(1.375rem,2.2vw,1.75rem)] italic leading-[1.35]">
                          &ldquo;{t.short}&rdquo;
                        </p>
                        <p className={body}>{t.full}</p>
                      </blockquote>
                    </figure>
                  </FadeIn>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* 4. Host */}
      <HostIntro
        eyebrow={null}
        heading="Hosted by Tarang Hirani."
        imageClassName="max-w-[480px] flex-[1_1_380px]"
        imagePosition="object-[50%_20%]"
        body={
          <p className={body}>
            He leads every journey in person, with more than twelve years
            behind a camera in the forests of central India and the plains of
            East Africa.
          </p>
        }
        actions={
          <Link href="/gallery" className={linkOnLight}>
            See the work <Arrow />
          </Link>
        }
      />

      {/* 5. Destinations */}
      {destinations.length > 0 && (
        <section
          aria-labelledby="destinations-heading"
          className="border-t border-charcoal/10 bg-parchment"
        >
          <div className={`${container} flex flex-col gap-14 py-24 md:py-[140px]`}>
            <FadeIn className="flex flex-wrap items-end justify-between gap-6">
              <h2 id="destinations-heading" className={h2}>
                Where these stories began.
              </h2>
              <Link href="/destinations" className={`${textCta} text-charcoal hover:text-bark ${focusLight}`}>
                All destinations <Arrow />
              </Link>
            </FadeIn>
            <ul className="grid gap-10 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]">
              {destinations.map((d, i) => (
                <li key={d.slug}>
                  <FadeIn delay={i * 100}>
                    <Link
                      href={`/destinations/${d.slug}`}
                      className={`group flex flex-col text-charcoal ${focusLight}`}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#e4e1da]">
                        <Image
                          src={d.publicId}
                          alt={d.alt}
                          fill
                          loader={cloudinaryLoader}
                          sizes="(min-width: 1024px) 45vw, 100vw"
                          className="object-cover transition-transform duration-[800ms] ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                        />
                      </div>
                      <div className="mt-6 flex items-end justify-between gap-6 border-t border-charcoal/10 pt-6">
                        <span className="flex flex-col gap-1.5">
                          <span className="font-display text-[30px] font-medium leading-tight">
                            {d.name}
                          </span>
                          <Sub
                            lead={d.region}
                            muted={`${d.stories} ${d.stories === 1 ? "story" : "stories"}`}
                          />
                        </span>
                        <Arrow className="font-body text-2xl" />
                      </div>
                    </Link>
                  </FadeIn>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 6. Contact band */}
      <section
        aria-labelledby="contact-heading"
        className="relative overflow-hidden bg-forest text-white"
      >
        <Image
          src={IMAGES.contact}
          alt=""
          fill
          loader={cloudinaryLoader}
          sizes="100vw"
          className="object-cover object-[50%_75%] opacity-[0.22] mix-blend-luminosity"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[rgba(24,45,9,0.6)]" />
        <FadeIn className="relative mx-auto flex max-w-[1080px] flex-col items-center gap-7 px-6 py-24 text-center md:px-10 md:py-40">
          <h2
            id="contact-heading"
            className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-medium leading-[1.08]"
          >
            One message. The rest is arranged.
          </h2>
          <p className="max-w-[640px] font-display text-[21px] leading-normal text-white/80">
            Tell us what you hope to see. We read and answer every message
            personally.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-4">
            <Link href="/#enquire" className={`${buttonSolidOnDark} ${focusDark} focus-visible:ring-offset-forest`}>
              Start your Asili story <Arrow />
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonOutlineOnDark} ${focusDark} focus-visible:ring-offset-forest`}
            >
              Message on WhatsApp <Arrow />
            </a>
          </div>
        </FadeIn>
      </section>

      {/* 7. Newsletter */}
      <FieldNotes />
    </div>
  );
}
