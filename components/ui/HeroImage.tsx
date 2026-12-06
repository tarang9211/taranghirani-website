import Head from "next/head";
import { getImageProps } from "next/image";
import { cldUrl } from "../../lib/homeImages";

// Full-bleed hero photograph (the LCP image). Cloudinary crops the one
// photograph per breakpoint, so phones download a portrait crop and desktops
// a wide one, and both are preloaded for their own media query.
const cropLoader =
  (crop: string) =>
  ({ src, width }: { src: string; width: number }) =>
    cldUrl(src, `${crop},f_auto,q_auto,w_${width}`);

export default function HeroImage({
  publicId,
  alt,
  className = "",
  desktopCrop = "c_fill,g_auto,ar_16:9",
  mobileCrop = "c_fill,g_auto,ar_3:4",
}: {
  publicId: string;
  alt: string;
  // object-position and animation classes for the <img>.
  className?: string;
  desktopCrop?: string;
  mobileCrop?: string;
}) {
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    src: publicId,
    alt: "",
    fill: true,
    priority: true,
    sizes: "100vw",
    loader: cropLoader(desktopCrop),
  });
  const {
    props: { alt: _alt, fetchPriority: _fp, ...mobileImg },
  } = getImageProps({
    src: publicId,
    alt: "",
    fill: true,
    priority: true,
    sizes: "100vw",
    loader: cropLoader(mobileCrop),
  });

  return (
    <>
      <Head>
        <link
          rel="preload"
          as="image"
          imageSrcSet={mobileImg.srcSet}
          imageSizes="100vw"
          media="(max-width: 767px)"
        />
        <link
          rel="preload"
          as="image"
          imageSrcSet={desktopSrcSet}
          imageSizes="100vw"
          media="(min-width: 768px)"
        />
      </Head>
      <picture>
        <source media="(min-width: 768px)" srcSet={desktopSrcSet} sizes="100vw" />
        <img
          {...mobileImg}
          alt={alt}
          // Next 16 no longer sets these from `priority`, and React 18.2
          // only passes fetchpriority through in lowercase.
          loading="eager"
          {...{ fetchpriority: "high" }}
          className={`object-cover ${className}`}
        />
      </picture>
    </>
  );
}
