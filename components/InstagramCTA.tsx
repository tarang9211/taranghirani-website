import React from "react";
import FadeIn from "./FadeIn";
import { Arrow, focusDark, textCta } from "./ui/cta";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "../lib/constants";

export default function InstagramCTA() {
  return (
    <section className="bg-charcoal py-24 md:py-32">
      <div className="mx-auto max-w-3xl px-6 md:px-12 text-center">
        <FadeIn>
          <p className="font-display text-xl md:text-2xl lg:text-3xl font-light text-white/80 leading-relaxed tracking-tight">
            Follow along for field notes, behind-the-scenes and photography
            tips.
          </p>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${textCta} mt-10 text-sage hover:text-white ${focusDark}`}
          >
            {INSTAGRAM_HANDLE} <Arrow />
          </a>
        </FadeIn>
      </div>
    </section>
  );
}
