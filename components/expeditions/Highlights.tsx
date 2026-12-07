import {
  Bed,
  Binoculars,
  Bird,
  Camera,
  Droplet,
  History,
  House,
  Landmark,
  Leaf,
  Mountain,
  PawPrint,
  Sprout,
  Sun,
  Sunrise,
  Trees,
  Users,
  Waves,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import FadeIn from "../FadeIn";
import type { Highlight, HighlightIcon } from "../../lib/expeditions";

// Every name in HIGHLIGHT_ICONS (lib/expeditions.ts) maps to its icon here.
const ICONS: Record<HighlightIcon, LucideIcon> = {
  bed: Bed,
  bird: Bird,
  binoculars: Binoculars,
  camera: Camera,
  droplet: Droplet,
  history: History,
  house: House,
  landmark: Landmark,
  leaf: Leaf,
  mountain: Mountain,
  "paw-print": PawPrint,
  sprout: Sprout,
  sun: Sun,
  sunrise: Sunrise,
  trees: Trees,
  users: Users,
  waves: Waves,
};

// Four titled cards from a destination's `highlights`.
export default function Highlights({ items }: { items: Highlight[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-8">
      {items.map(({ icon, title, text }, i) => {
        const Icon = ICONS[icon];
        return (
          <li key={title}>
            <FadeIn
              delay={i * 80}
              className="flex h-full flex-col gap-3.5 border-t border-charcoal/15 pt-6"
            >
              <span
                aria-hidden="true"
                className="flex h-[52px] w-[52px] shrink-0 items-center justify-center border border-olive-dark/30 text-olive-dark"
              >
                <Icon size={24} strokeWidth={1.5} />
              </span>
              <h3 className="font-display text-[23px] font-medium leading-[1.2]">
                {title}
              </h3>
              <p className="text-[17px] leading-[1.6] text-smoke">{text}</p>
            </FadeIn>
          </li>
        );
      })}
    </ul>
  );
}
