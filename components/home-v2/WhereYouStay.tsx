import FadeIn from "../FadeIn";
import SectionHeader from "./SectionHeader";
import { container } from "./styles";

// The design has a photo above each card. There are no lodge photos in
// Cloudinary yet, so the cards run text-only until real ones are added.
const STAYS = [
  {
    title: "Inside the forest",
    body: "Some nights are spent in forest rest houses within the reserve itself. You wake to alarm calls and birdsong.",
  },
  {
    title: "At the forest’s edge",
    body: "Quiet lodges a short drive from the gate, with cottages that open onto the trees and naturalists on hand.",
  },
  {
    title: "Rest and quiet",
    body: "For the days between drives: a pool, a spa, a lake at sunset. Room to slow down before you fly home.",
  },
];

export default function WhereYouStay() {
  return (
    <section id="stay" aria-labelledby="stay-heading" className="bg-parchment text-charcoal">
      <div className={`${container} flex flex-col gap-14 py-24 md:py-[140px]`}>
        <SectionHeader
          id="stay-heading"
          title="Where you stay"
          italic="matters."
          intro="Every stay is chosen for where it sits, how it feels and how it treats the forest around it."
        />
        <ul className="grid gap-x-8 gap-y-10 md:grid-cols-3">
          {STAYS.map((s, i) => (
            <li key={s.title}>
              <FadeIn delay={i * 100} className="flex flex-col gap-4 border-t border-charcoal/15 pt-8">
                <h3 className="font-display text-[26px] font-semibold">{s.title}</h3>
                <p className="leading-[1.65] text-smoke">{s.body}</p>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
