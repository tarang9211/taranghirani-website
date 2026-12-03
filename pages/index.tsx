import PageMeta from "../components/PageMeta";
import Hero from "../components/Hero";
import ImageCarousel from "../components/ImageCarousel";
import SafariOffering from "../components/SafariOffering";
import UpcomingExpeditions from "../components/UpcomingExpeditions";
import AboutMe from "../components/AboutMe";
import Testimonials from "../components/Testimonials";

import { getHeroImages, listImages } from "../lib/helpers";
import { featuredTestimonials } from "../lib/testimonials";
import {
  HOME_DESCRIPTION,
  HOME_JSON_LD,
  HOME_PAGE_TITLE,
} from "../lib/homeMeta";
import { jsonLdGraph } from "../lib/jsonLd";

export async function getStaticProps() {
  const [heroImages, carouselImages] = await Promise.all([
    getHeroImages(),
    listImages(20),
  ]);

  return {
    props: {
      heroDesktop: heroImages.desktop,
      heroMobile: heroImages.mobile,
      carouselImages,
      testimonials: featuredTestimonials(3),
    },
    revalidate: 3600,
  };
}

export default function Home({
  heroDesktop,
  heroMobile,
  carouselImages,
  testimonials,
}) {
  // The photography leads: work first, then who made it, then the trips.
  return (
    <div className="bg-charcoal text-parchment">
      <PageMeta
        title={HOME_PAGE_TITLE}
        description={HOME_DESCRIPTION}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdGraph(HOME_JSON_LD) }}
        />
      </PageMeta>
      <Hero
        desktopSrc={heroDesktop.url}
        mobileSrc={heroMobile.url}
        desktopAlt={heroDesktop.alt}
        mobileAlt={heroMobile.alt}
      />
      <ImageCarousel images={carouselImages} />
      <AboutMe />
      <UpcomingExpeditions theme="dark" showViewAll concise />
      <Testimonials items={testimonials} />
      <SafariOffering />
    </div>
  );
}
