import { ReactNode } from "react";
import { Leaf } from "lucide-react";
import { focusDual } from "./styles";

// Native disclosure, as in the expedition pages design: a Playfair title and
// a 44px leaf box that fills olive-dark when open while the leaf turns -90deg.
// Motion stops under reduced motion (styles/globals.css).
export default function LeafAccordion({
  title,
  defaultOpen = false,
  headingLevel = 3,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  // The title's heading level, so it nests under the section's heading.
  headingLevel?: 3 | 4;
  children: ReactNode;
}) {
  const Heading = headingLevel === 4 ? "h4" : "h3";
  return (
    <details open={defaultOpen} className="group/acc border-b border-charcoal/15">
      <summary
        className={`group/sum flex min-h-[80px] cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden ${focusDual}`}
      >
        <Heading className="font-display text-[clamp(22px,2vw,28px)] font-medium leading-[1.2] text-charcoal">
          {title}
        </Heading>
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center border border-charcoal/20 text-charcoal transition-colors duration-300 group-hover/sum:border-olive group-open/acc:border-olive-dark group-open/acc:bg-olive-dark group-open/acc:text-white"
        >
          <Leaf
            size={20}
            strokeWidth={1.5}
            className="transition-transform duration-300 group-open/acc:-rotate-90"
          />
        </span>
      </summary>
      <div className="flex max-w-[720px] flex-col gap-5 pb-9 pt-1">{children}</div>
    </details>
  );
}
