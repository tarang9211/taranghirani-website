import FadeIn from "../FadeIn";
import { Arrow } from "../ui/cta";
import { container, focusLight, textCta } from "./styles";

const PRINCIPLES = [
  {
    title: "Read from the forest",
    body: "In India, every sighting begins with the forest itself: pugmarks, alarm calls and the lie of the land, read patiently from first light.",
  },
  {
    title: "Chosen, then vetted",
    body: "Every lodge, vehicle and route is tested first-hand before a single guest arrives.",
  },
  {
    title: "Camera optional",
    body: "Bring a camera if you like. Help is there when you want it. If you only want to watch, you get the best seat.",
  },
];

export default function Philosophy() {
  return (
    <section aria-labelledby="philosophy-heading" className="bg-paper text-charcoal">
      <div className={`${container} py-24 md:py-[140px]`}>
        <FadeIn className="flex max-w-[1100px] flex-col gap-12">
          <h2
            id="philosophy-heading"
            className="font-display text-[2.125rem] font-normal leading-[1.12] tracking-[-0.01em] md:text-5xl lg:text-[3.75rem]"
          >
            Most safaris show you a tiger.{" "}
            <em className="text-smoke">We take you into its world</em>, and
            stay until the light is right.
          </h2>
          <ol className="grid gap-10 border-t border-charcoal/10 pt-10 md:grid-cols-3">
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} className="flex flex-col gap-3">
                <span aria-hidden="true" className="font-display text-[15px] text-bark">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-[22px] font-semibold">{p.title}</h3>
                <p className="leading-[1.65] text-smoke">{p.body}</p>
              </li>
            ))}
          </ol>
          <a href="#enquire" className={`${textCta} self-start text-charcoal hover:text-bark ${focusLight}`}>
            Begin a conversation <Arrow />
          </a>
        </FadeIn>
      </div>
    </section>
  );
}
