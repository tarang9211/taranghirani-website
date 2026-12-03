import SectionHeader from "./SectionHeader";
import { container } from "./styles";

const SEASONS = [
  { months: "October to November", title: "The forests reopen", body: "Lush and green after the rains, with cool mornings and migrant birds arriving." },
  { months: "December to January", title: "Mist and cold mornings", body: "Soft light through the mist. Dawn drives in an open jeep can be close to freezing." },
  { months: "February to March", title: "The forest turns gold", body: "Warmer days, open meadows, and the dry forest begins to thin." },
  { months: "April to June", title: "Heat and water", body: "Long hot days. Animals gather at water, and sightings are often at their best." },
];

export default function WhenToGo() {
  return (
    <section
      id="when"
      aria-labelledby="when-heading"
      className="border-t border-charcoal/10 bg-paper text-charcoal"
    >
      <div className={`${container} flex flex-col gap-10 py-24 md:pb-[140px] md:pt-[120px]`}>
        <SectionHeader
          id="when-heading"
          title="When"
          italic="to go."
          intro="Central India's core zones open in October and close at the end of June. Each season has its own character."
        />
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
          {SEASONS.map((s) => (
            <li key={s.months} className="flex flex-col gap-2.5 border-t border-charcoal/15 py-7 pr-6">
              <span className="text-sm tracking-[0.06em] text-bark">{s.months}</span>
              <h3 className="font-display text-2xl font-semibold">{s.title}</h3>
              <p className="text-[15px] leading-[1.65] text-smoke">{s.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
