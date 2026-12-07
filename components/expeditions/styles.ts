// Shared class strings for the expedition listing and detail pages
// (handoff Dec 2026). Olive is the accent; sage and bark stay off these pages.

import { ctaType, focusDual } from "../ui/cta";

export { focusDual };

// Square, 44px minimum. Dark fill on light surfaces, hover to olive-dark.
export const buttonDark = `group inline-flex min-h-[44px] items-center justify-center gap-2 border border-charcoal bg-charcoal px-[26px] py-[14px] ${ctaType} text-white transition-colors duration-300 hover:border-olive-dark hover:bg-olive-dark ${focusDual}`;

// The compact card button from the design: 15px, 10px by 16px, still 44px tall.
export const buttonDarkSmall = `inline-flex min-h-[44px] items-center justify-center bg-charcoal px-4 py-2.5 font-body text-[15px] font-medium text-white transition-colors duration-300 hover:bg-olive-dark ${focusDual}`;

// Outline twin of buttonDarkSmall, for the secondary card action (waitlist).
export const buttonOutlineSmall = `inline-flex min-h-[44px] items-center justify-center border border-charcoal px-4 py-2.5 font-body text-[15px] font-medium text-charcoal transition-colors duration-300 hover:border-olive-dark hover:text-olive-dark ${focusDual}`;

// Outline on light surfaces.
export const buttonOutline = `group inline-flex min-h-[44px] items-center justify-center gap-2 border border-charcoal px-[26px] py-[14px] ${ctaType} text-charcoal transition-colors duration-300 hover:border-olive-dark hover:text-olive-dark ${focusDual}`;

// On dark surfaces and photographs.
export const buttonLight = `group inline-flex min-h-[44px] items-center justify-center gap-2 border border-white bg-white px-[30px] py-[18px] ${ctaType} text-charcoal transition-colors duration-300 hover:border-olive hover:bg-olive ${focusDual}`;
export const buttonOutlineLight = `group inline-flex min-h-[44px] items-center justify-center gap-2 border border-white/60 px-[30px] py-[18px] ${ctaType} text-white transition-colors duration-300 hover:border-olive hover:text-olive ${focusDual}`;

// Arrow text link on light surfaces.
export const textLink = `group inline-flex min-h-[44px] items-center gap-2 ${ctaType} text-charcoal transition-colors duration-300 hover:text-olive-dark ${focusDual}`;

export const sectionHeading =
  "font-display text-[2rem] font-medium leading-[1.1] tracking-[-0.01em] md:text-[2.75rem]";

export const subHeading =
  "font-display text-[22px] font-medium leading-tight tracking-[-0.01em] md:text-[26px]";

// Destination images are full Cloudinary URLs in destinations.json; swap in a
// crop and width so cards never download the 1920px original.
export const cardImageLoader =
  (aspect: string) =>
  ({ src, width }: { src: string; width: number }) =>
    src.replace(
      /\/upload\/(?:[^/]*(?:f_auto|q_auto|w_\d+)[^/]*\/)?/,
      `/upload/c_fill,g_auto,ar_${aspect},f_auto,q_auto,w_${width}/`,
    );
