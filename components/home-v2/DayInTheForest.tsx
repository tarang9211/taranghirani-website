import Image from "next/image";
import FadeIn from "../FadeIn";
import { HOME_IMAGES, cloudinaryLoader } from "../../lib/homeImages";
import SectionHeader from "./SectionHeader";
import { container } from "./styles";

const MOMENTS = [
  { time: "5:30", title: "Tea at the gate", body: "Hot tea in the dark while the forest wakes. The gates open at first light." },
  { time: "6:00", title: "The morning drive", body: "Slow tracking through the core zone, reading pugmarks and alarm calls." },
  { time: "9:00", title: "Breakfast in the field", body: "A pause under the trees, with the jeep parked and the birds close." },
  { time: "12:00", title: "Rest at the lodge", body: "Lunch, a long siesta, or a book on the veranda through the heat of the day." },
  { time: "15:00", title: "The afternoon drive", body: "Back in as the light turns gold, when the forest stirs again." },
  { time: "19:30", title: "Dinner under the trees", body: "Stories of the day by the fire, and the night sounds of the jungle." },
];

export default function DayInTheForest() {
  const { dayMorning, dayTrack } = HOME_IMAGES;
  return (
    <section id="day" aria-labelledby="day-heading" className="bg-paper text-charcoal">
      <div className={`${container} flex flex-col gap-14 py-24 md:py-[140px]`}>
        <SectionHeader
          id="day-heading"
          title="A day"
          italic="in the forest."
          intro="Every day follows the rhythm of the forest. This is how most of them unfold."
        />
        <div className="flex flex-wrap gap-6">
          {[
            { img: dayMorning, flex: "flex-[1_1_420px]", sizes: "(min-width: 1024px) 55vw, 100vw" },
            { img: dayTrack, flex: "flex-[1_1_300px]", sizes: "(min-width: 1024px) 40vw, 100vw" },
          ].map(({ img, flex, sizes }) => (
            <div
              key={img.publicId}
              className={`relative min-h-[300px] overflow-hidden rounded-xl bg-[#e4e1da] md:min-h-[380px] ${flex}`}
            >
              <Image
                src={img.publicId}
                alt={img.alt}
                fill
                loader={cloudinaryLoader}
                sizes={sizes}
                className="object-cover"
              />
            </div>
          ))}
        </div>
        <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {MOMENTS.map((m, i) => (
            <li key={m.time}>
              <FadeIn delay={i * 60} className="flex flex-col gap-2.5 border-t border-charcoal/15 pr-6 pt-7">
                <span className="font-display text-[28px] leading-none text-bark">
                  <time>{m.time}</time>
                </span>
                <h3 className="font-display text-xl font-semibold">{m.title}</h3>
                <p className="text-[15px] leading-[1.65] text-smoke">{m.body}</p>
              </FadeIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
