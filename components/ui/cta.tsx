// Shared call-to-action styles for every page: solid and outline buttons,
// arrow text links and Subscribe. Sentence case in the source strings,
// 17px, weight 500, 0.01em tracking, body font (Inter).
// Reduced motion is handled globally in styles/globals.css.

export const ctaType = "font-body text-cta font-medium tracking-cta";

// The arrow glyph after a label. Moves 4px right when its `group` is hovered.
export const arrow =
  "inline-block transition-transform duration-300 ease-out group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`${arrow} ${className}`}>
      &rarr;
    </span>
  );
}

// Arrow text link. Callers add the colour pair for their surface.
export const textCta = `group inline-flex min-h-[44px] items-center gap-2 ${ctaType} transition-colors duration-300`;

const button = `group inline-flex min-h-[44px] items-center justify-center gap-2 border px-[30px] py-[18px] ${ctaType} transition-colors duration-300`;

export const focusDark =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal";

export const focusLight =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-bark focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

// On dark surfaces (charcoal, forest, photographs).
export const buttonSolidOnDark = `${button} border-white bg-white text-charcoal hover:border-sage hover:bg-sage hover:text-charcoal`;
export const buttonOutlineOnDark = `${button} border-white/50 text-white hover:border-sage hover:text-sage`;

// On light surfaces (paper, parchment). Sage fails contrast as text on light,
// so the outline hover uses bark, its darker tint.
export const buttonSolidOnLight = `${button} border-charcoal bg-charcoal text-white hover:border-bark hover:bg-bark`;
export const buttonOutlineOnLight = `${button} border-charcoal text-charcoal hover:border-bark hover:text-bark`;

// Dual focus ring from the expedition pages handoff: a 2px white outline over
// a 4px charcoal ring, so it shows on light and dark sections alike.
export const focusDual =
  "focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-white focus-visible:ring-4 focus-visible:ring-charcoal";
