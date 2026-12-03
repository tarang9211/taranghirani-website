// Photographs for the redesigned home page (pages/home-v2.tsx). Swap a slot by
// changing its Cloudinary public id; the transforms are added by cldUrl().
// Destination cards use each destination's own image from destinations.json.

const CLOUD = "https://res.cloudinary.com/duiyn8wll/image/upload";

export interface HomeImage {
  publicId: string;
  alt: string;
  width: number; // original pixel size, for next/image aspect ratios
  height: number;
}

// Builds a delivery URL. next/image's loader is bypassed for these (see
// cloudinaryLoader) so Cloudinary does the resizing and format negotiation.
export function cldUrl(publicId: string, transforms: string): string {
  return `${CLOUD}/${transforms}/${publicId}`;
}

// next/image loader: lets the component pick widths for srcset while
// Cloudinary serves each size (f_auto picks AVIF/WebP per browser).
export function cloudinaryLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  return cldUrl(src, `f_auto,q_${quality ?? "auto"},c_limit,w_${width}`);
}

export const HOME_IMAGES = {
  hero: {
    publicId: "_Z9_20260425_TMH_7419_website_znje3q",
    alt: "A herd of Asian elephants with a calf crosses a forest track under tall sal trees",
    width: 5117,
    height: 6396,
  },
  heroCredit: "Elephant herd, Jim Corbett",
  guestWords: {
    publicId: "_Z9_20251231_TMH_2311_wm_wyiafz",
    alt: "",
    width: 7655,
    height: 5103,
  },
  dayMorning: {
    publicId: "_Z9_20260212_083923_TMH_wm_kcmr10",
    alt: "Shafts of morning light fall through tall sal trees onto a safari jeep on a forest track",
    width: 4483,
    height: 3586,
  },
  dayTrack: {
    publicId: "_Z9_20260212_083717_TMH_wm_rbn0iq",
    alt: "A forest track glowing in low golden light between sal trees",
    width: 4654,
    height: 3100,
  },
  host: {
    publicId: "8ec3734c-a6c3-4e67-af27-85fe20e6dabe_z8zwst",
    alt: "Tarang Hirani standing beside his framed wildlife photographs at an exhibition",
    width: 3120,
    height: 4160,
  },
} satisfies Record<string, HomeImage | string>;
