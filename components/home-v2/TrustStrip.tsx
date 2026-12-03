import { container } from "./styles";

export interface TrustFact {
  value: string;
  label: string;
  accent?: boolean;
}

// Only verifiable facts (confirmed by Tarang, Dec 2026).
export default function TrustStrip({ facts }: { facts: TrustFact[] }) {
  return (
    <section aria-label="At a glance" className="border-t border-white/10 bg-charcoal">
      <dl
        className={`${container} grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 ${facts.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
      >
        {facts.map((f) => (
          <div key={f.label} className="flex flex-col-reverse gap-1.5">
            <dt className="text-[13px] uppercase tracking-[0.14em] text-white/60">
              {f.label}
            </dt>
            <dd
              className={`font-display text-[2.5rem] leading-none ${f.accent ? "text-sage" : "text-white"}`}
            >
              {f.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
