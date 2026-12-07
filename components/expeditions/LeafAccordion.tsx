import { ReactNode } from "react";
import { Leaf } from "lucide-react";
import { focusDual } from "./styles";

// Native disclosure. The Leaf box fills olive-dark when open and the leaf
// turns white and rotates -90deg. Motion stops under reduced motion
// (styles/globals.css).
export default function LeafAccordion({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={defaultOpen} className="group/acc border-b border-charcoal/10">
      <summary
        className={`flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden ${focusDual}`}
      >
        <h3 className="font-display text-[22px] font-medium leading-tight tracking-[-0.01em]">
          {title}
        </h3>
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center border border-olive-dark text-olive-dark transition-colors duration-300 group-open/acc:bg-olive-dark group-open/acc:text-white"
        >
          <Leaf
            size={20}
            strokeWidth={1.5}
            className="transition-transform duration-300 group-open/acc:-rotate-90"
          />
        </span>
      </summary>
      <div className="pb-8 pr-2 leading-[1.7] text-smoke md:pr-16">{children}</div>
    </details>
  );
}
