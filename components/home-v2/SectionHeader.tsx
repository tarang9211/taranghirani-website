import { ReactNode } from "react";
import { h2 } from "./styles";

// Heading on the left, a short intro on the right; stacks on phones.
export default function SectionHeader({
  id,
  title,
  italic,
  intro,
  dark = false,
}: {
  id: string;
  title: string;
  italic: string;
  intro: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <h2 id={id} className={`${h2} max-w-[680px] ${dark ? "text-white" : ""}`}>
        {title} <em className="font-normal">{italic}</em>
      </h2>
      <p className={`max-w-[400px] leading-[1.65] ${dark ? "text-white/60" : "text-smoke"}`}>
        {intro}
      </p>
    </div>
  );
}
