import { FormEvent, useState } from "react";
import { WHATSAPP_URL } from "../../lib/constants";
import { focusDual } from "./styles";

type Status = "idle" | "loading" | "success" | "error";

const label = "text-sm uppercase tracking-[0.14em] text-smoke";
const field = `box-border h-14 w-full rounded-none border border-[#858585] bg-white px-4 text-[17px] text-charcoal ${focusDual}`;

// The "Hold your seat" form from the expedition pages design. Posts to the
// same /api/contact route as every other enquiry, tagged with the trip.
export default function BookingForm({
  title,
  dates,
  subject,
  maxGuests,
}: {
  title: string; // "Beyond the Ken · Panna"
  dates: string; // "April 7–11, 2027", or "Next dates"
  subject: string; // the enquiry email subject
  maxGuests: number;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => ((data.get(k) as string) || "").trim();

    if (get("company")) {
      setStatus("success");
      return;
    }

    const name = get("name");
    const email = get("email");
    const phoneRaw = get("phone");
    if (name.length < 2) return fail("Please enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return fail("Please enter a valid email address.");

    // One phone field: a number without a + is read as Indian (+91).
    const { parseMobile } = await import("../../lib/phone");
    const parsed = parseMobile("+91", phoneRaw);
    if (!parsed)
      return fail(
        "Please enter a valid mobile number. Outside India, start with your country code, e.g. +44.",
      );

    const note = get("message");
    const message = `Guests: ${get("guests")}\n\n${note || "Please send the itinerary and costs."}`;

    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          countryCode: `+${parsed.countryCallingCode}`,
          phone: String(parsed.nationalNumber),
          message,
          source: "workshops",
          subject,
        }),
      });
      if (res.ok) {
        setStatus("success");
        form.reset();
        if (typeof window !== "undefined" && window.fbq) {
          window.fbq("track", "Lead", {
            content_category: "workshops",
            content_name: subject,
          });
        }
      } else {
        const body = await res.json().catch(() => ({}));
        fail(body.error || "Something went wrong. Please try again.");
      }
    } catch {
      fail("Something went wrong. Please try again.");
    }
  }

  function fail(msg: string) {
    setError(msg);
    setStatus("error");
  }

  const header = (
    <div className="col-span-full flex flex-wrap items-baseline justify-between gap-3 border-b border-charcoal/10 pb-5">
      <span className="font-display text-[26px] font-medium">{title}</span>
      <span className="text-[17px] text-smoke">{dates}</span>
    </div>
  );

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex min-w-0 flex-[999_1_560px] flex-col gap-5 border border-charcoal/[0.12] bg-white p-10"
      >
        {header}
        <p className="font-display text-[26px] font-medium">
          Thank you. Your enquiry is on its way.
        </p>
        <p className="text-[17px] leading-[1.65] text-smoke">
          Expect a personal reply within 48 hours, with your itinerary and
          costs.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative grid min-w-0 flex-[999_1_560px] grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6 border border-charcoal/[0.12] bg-white p-6 sm:p-10"
    >
      {header}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="b-name" className={label}>
          Full name
        </label>
        <input id="b-name" name="name" type="text" autoComplete="name" required className={field} />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="b-email" className={label}>
          Email
        </label>
        <input id="b-email" name="email" type="email" autoComplete="email" required className={field} />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="b-phone" className={label}>
          Phone or WhatsApp
        </label>
        <input id="b-phone" name="phone" type="tel" autoComplete="tel" required className={field} />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="b-guests" className={label}>
          Guests
        </label>
        <select id="b-guests" name="guests" defaultValue="1" className={`${field} px-3`}>
          {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
      </div>
      <div className="col-span-full flex flex-col gap-2">
        <label htmlFor="b-msg" className={label}>
          Anything we should know? (optional)
        </label>
        <textarea
          id="b-msg"
          name="message"
          rows={3}
          className={`${field} h-auto resize-y py-3.5`}
        />
      </div>
      {status === "error" && (
        <p role="alert" className="col-span-full text-[15px] text-red-700">
          {error}{" "}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`underline underline-offset-2 ${focusDual}`}
          >
            Or message on WhatsApp.
          </a>
        </p>
      )}
      <div className="col-span-full flex flex-wrap items-center justify-between gap-4">
        <span className="text-[15px] text-smoke">
          We reply within 48 hours with your itinerary and costs.
        </span>
        <button
          type="submit"
          disabled={status === "loading"}
          className={`min-h-14 bg-charcoal px-8 text-[17px] font-medium text-white transition-colors duration-300 hover:bg-olive-dark disabled:cursor-not-allowed disabled:opacity-60 ${focusDual}`}
        >
          {status === "loading" ? "Sending…" : "Request my itinerary →"}
        </button>
      </div>
    </form>
  );
}
