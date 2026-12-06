import { FormEvent, useId } from "react";
import Link from "next/link";
import FadeIn from "../FadeIn";
import { useSubscribe } from "../EmailSignup";
import { Arrow, buttonSolidOnLight } from "../ui/cta";
import { container, focusLight, textCta } from "./styles";

// Newsletter signup. Same Kit route as the footer (/api/subscribe).
export default function FieldNotes() {
  const { status, subscribe } = useSubscribe();
  const inputId = useId();
  const loading = status === "loading";

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    subscribe(new FormData(e.currentTarget).get("email") as string);
  }

  return (
    <section
      id="journal"
      aria-labelledby="journal-heading"
      className="border-t border-charcoal/10 bg-parchment text-charcoal"
    >
      <div className={`${container} flex flex-wrap items-center justify-between gap-12 py-20 md:py-28`}>
        <FadeIn className="flex flex-[1_1_420px] flex-col gap-4">
          <h2
            id="journal-heading"
            className="font-display text-[1.875rem] font-medium leading-[1.12] md:text-[2.75rem]"
          >
            Letters from the Forest
          </h2>
          <p className="text-[17px] leading-[1.65] text-smoke">
            One photograph and one story from the field, every Monday morning.
            Unsubscribe whenever you like.
          </p>
          <Link href="/blog" className={`${textCta} self-start text-charcoal hover:text-bark ${focusLight}`}>
            Read the field notes <Arrow />
          </Link>
        </FadeIn>
        <div className="flex-[1_1_440px]" aria-live="polite">
          {status === "success" || status === "already" ? (
            <p role="status" className="font-display text-xl text-charcoal">
              {status === "already"
                ? "You're already on the list. Thank you."
                : "You're in. Check your inbox to confirm."}
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
              <div className="flex flex-[1_1_260px] flex-col gap-2">
                <label
                  htmlFor={inputId}
                  className="text-sm uppercase tracking-[0.16em] text-smoke"
                >
                  Email address
                </label>
                <input
                  id={inputId}
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  disabled={loading}
                  className="h-[54px] border border-charcoal/20 bg-white px-4 text-base text-charcoal placeholder:text-smoke focus:border-charcoal focus:outline-none focus:ring-1 focus:ring-charcoal disabled:opacity-50"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`${buttonSolidOnLight} h-[54px] !py-0 disabled:opacity-50 ${focusLight}`}
              >
                {loading ? (
                  "Subscribing…"
                ) : (
                  <>
                    Subscribe <Arrow />
                  </>
                )}
              </button>
              {status === "error" && (
                <p role="alert" className="w-full text-sm text-red-600">
                  Something went wrong. Please try again.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
