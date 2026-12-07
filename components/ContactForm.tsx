import React, { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { WHATSAPP_URL } from "../lib/constants";
import { Arrow, ctaType, focusDual } from "./ui/cta";

type Status = "idle" | "loading" | "success" | "error";

type Source = "contact" | "workshops" | "home";

type Theme = "dark" | "light";

const PHONE_ERROR =
  "Please enter a valid mobile number for the country you picked.";

type FieldErrors = Partial<
  Record<"name" | "email" | "phone" | "message", string>
>;

const COUNTRY_CODES: { code: string; label: string }[] = [
  { code: "+91", label: "India" },
  { code: "+1", label: "USA / Canada" },
  { code: "+44", label: "United Kingdom" },
  { code: "+61", label: "Australia" },
  { code: "+971", label: "UAE" },
  { code: "+65", label: "Singapore" },
  { code: "+27", label: "South Africa" },
  { code: "+255", label: "Tanzania" },
  { code: "+254", label: "Kenya" },
  { code: "+49", label: "Germany" },
  { code: "+33", label: "France" },
  { code: "+31", label: "Netherlands" },
  { code: "+34", label: "Spain" },
  { code: "+39", label: "Italy" },
  { code: "+41", label: "Switzerland" },
  { code: "+46", label: "Sweden" },
  { code: "+47", label: "Norway" },
  { code: "+45", label: "Denmark" },
  { code: "+81", label: "Japan" },
  { code: "+82", label: "South Korea" },
  { code: "+852", label: "Hong Kong" },
  { code: "+86", label: "China" },
  { code: "+60", label: "Malaysia" },
  { code: "+66", label: "Thailand" },
  { code: "+64", label: "New Zealand" },
  { code: "+55", label: "Brazil" },
  { code: "+972", label: "Israel" },
  { code: "+90", label: "Turkey" },
];

function validate(fields: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): FieldErrors {
  const errors: FieldErrors = {};

  if (!fields.name) {
    errors.name = "Please enter your name.";
  } else if (fields.name.length < 2) {
    errors.name = "Please enter your full name.";
  }

  if (!fields.email) {
    errors.email = "Please enter your email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!fields.phone) {
    errors.phone = "Please enter your phone number.";
  }

  if (!fields.message) {
    errors.message = "Please add a short message.";
  } else if (fields.message.length < 4) {
    errors.message = "Please share a little more detail.";
  }

  return errors;
}

export default function ContactForm({
  source = "contact",
  theme = "dark",
  subject,
  defaultMessage,
  tone = "default",
}: {
  source?: Source;
  theme?: Theme;
  // "olive": the expeditions pages' accent, boxed fields and the dual focus
  // ring. Everywhere else keeps the default sage styling.
  tone?: "default" | "olive";
  // When set, the enquiry is pinned to a fixed subject (e.g. a specific
  // expedition): a hidden field carries it to the API and the freeform
  // "What's this about?" selector is hidden since the subject supersedes it.
  subject?: string;
  // Pre-populates the (still editable) message textarea.
  defaultMessage?: string;
}) {
  const isLight = theme === "light";
  const olive = tone === "olive";
  // Accent colour for borders, icons and the button on this surface. Full
  // class names so Tailwind keeps them.
  const accent = olive
    ? isLight
      ? { text: "text-olive-dark", bg: "bg-olive-dark", border: "border-olive-dark", button: "border-olive-dark text-charcoal hover:bg-olive-dark hover:text-white" }
      : { text: "text-olive", bg: "bg-olive", border: "border-olive", button: "border-olive text-white hover:bg-olive hover:text-charcoal" }
    : { text: "text-sage", bg: "bg-sage", border: "border-sage", button: "" };

  // Theme-aware class fragments. Sage stays the accent (hairline, arrow, focus
  // underline, button border/hover); functional text shifts to charcoal/smoke
  // on light so it stays legible — sage-on-paper fails contrast.
  const labelClass = `block text-sm font-medium uppercase tracking-[0.2em] mb-3 ${
    isLight ? "text-smoke" : olive ? "text-white/80" : "text-sage/80"
  }`;
  // Olive: boxed fields with 3:1 borders and the dual focus ring.
  const fieldShape = olive
    ? `border px-4 ${focusDual}`
    : "border-0 border-b px-0 focus:outline-none focus:ring-0";
  const baseInputClass = `w-full bg-transparent ${fieldShape} py-3 text-base transition-colors duration-300 disabled:opacity-50 ${
    isLight
      ? "text-charcoal placeholder:text-smoke/50"
      : olive
        ? "text-white placeholder:text-white/50"
        : "text-white placeholder:text-white/25"
  }`;
  const normalBorder = olive
    ? isLight
      ? "border-charcoal/50"
      : "border-white/50"
    : isLight
      ? "border-charcoal/20"
      : "border-white/15";
  const focusBorder = olive
    ? isLight
      ? "focus:border-charcoal"
      : "focus:border-white"
    : "focus:border-sage";
  const errorBorder = isLight
    ? "border-red-500/70 focus:border-red-500"
    : "border-red-400/70 focus:border-red-400";
  const inputClass = (hasError: boolean) =>
    `${baseInputClass} ${
      hasError ? errorBorder : `${normalBorder} ${focusBorder}`
    }`;
  const selectClass = `appearance-none bg-transparent ${fieldShape} ${normalBorder} ${olive ? "pr-8" : "pr-6"} py-3 text-base ${focusBorder} transition-colors duration-300 disabled:opacity-50 cursor-pointer ${
    isLight ? "text-charcoal" : "text-white"
  }`;
  const optionClass = isLight ? "bg-paper text-charcoal" : "bg-charcoal text-white";
  const errorTextClass = `mt-2 text-sm ${isLight ? "text-red-600" : "text-red-400"}`;

  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState<string>("");
  const [countryCode, setCountryCode] = useState("+91");
  const [errors, setErrors] = useState<FieldErrors>({});
  // Numbering rules load on first focus so they stay out of the page bundle.
  const phoneLib = useRef<typeof import("../lib/phone") | null>(null);
  const lastPhone = useRef("");

  function clearError(field: keyof FieldErrors) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;

    const form = e.currentTarget;
    const data = new FormData(form);

    // Honeypot — if filled, silently succeed (bots usually fill all fields)
    if ((data.get("company") as string)?.trim()) {
      setStatus("success");
      return;
    }

    const fields = {
      name: ((data.get("name") as string) || "").trim(),
      email: ((data.get("email") as string) || "").trim(),
      phone: ((data.get("phone") as string) || "").trim(),
      message: ((data.get("message") as string) || "").trim(),
    };

    const type = ((data.get("type") as string) || "").trim();
    const subjectField = ((data.get("subject") as string) || "").trim();

    const fieldErrors = validate(fields);
    if (fields.phone && !fieldErrors.phone) {
      const { parseMobile } = await import("../lib/phone");
      if (!parseMobile(countryCode, fields.phone)) {
        fieldErrors.phone = PHONE_ERROR;
      }
    }
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      setStatus("idle");
      return;
    }

    setErrors({});
    setStatus("loading");
    setSubmitError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          countryCode,
          type,
          source,
          subject: subjectField,
        }),
      });

      if (res.ok) {
        setStatus("success");
        form.reset();
        lastPhone.current = "";
        setCountryCode("+91");

        // Meta Pixel conversion event — fires only on a genuine submission
        // (not the honeypot path above). Segments contact vs expedition leads.
        if (typeof window !== "undefined" && window.fbq) {
          window.fbq("track", "Lead", {
            content_category: source,
            content_name: subjectField || type || "General",
          });
        }
      } else {
        const data = await res.json().catch(() => ({}));
        setSubmitError(data.error || "Something went wrong. Try again.");
        setStatus("error");
      }
    } catch {
      setSubmitError("Something went wrong. Try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="text-center py-12">
        <div className={`mx-auto h-px w-12 ${accent.bg}`} />
        <p className={`mt-8 text-sm font-medium uppercase tracking-[0.2em] ${accent.text}`}>
          Message Received
        </p>
        <h3
          className={`mt-4 font-display text-2xl md:text-3xl font-semibold tracking-tight ${
            isLight ? "text-charcoal" : "text-parchment"
          }`}
        >
          Thank you. We&apos;ll be in touch.
        </h3>
        <p
          className={`mt-4 text-sm md:text-base ${
            isLight ? "text-smoke" : "text-white/50"
          }`}
        >
          Every message is read personally and answered within 48 hours.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full" noValidate>
      {/* Fixed subject for this enquiry (e.g. a specific expedition) */}
      {subject && <input type="hidden" name="subject" value={subject} />}

      {/* Honeypot — visually hidden but available to bots */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Company
          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
        <div>
          <label htmlFor="contact-name" className={labelClass}>
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            name="name"
            autoComplete="name"
            disabled={status === "loading"}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            onChange={() => clearError("name")}
            className={inputClass(!!errors.name)}
          />
          {errors.name && (
            <p id="contact-name-error" role="alert" className={errorTextClass}>
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className={labelClass}>
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            name="email"
            autoComplete="email"
            disabled={status === "loading"}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            onChange={() => clearError("email")}
            className={inputClass(!!errors.email)}
          />
          {errors.email && (
            <p id="contact-email-error" role="alert" className={errorTextClass}>
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8">
        <label htmlFor="contact-phone" className={labelClass}>
          Phone
        </label>
        <div className="flex items-end gap-3">
          <div className="relative">
            <select
              aria-label="Country code"
              value={countryCode}
              onChange={(e) => {
                setCountryCode(e.target.value);
                clearError("phone");
              }}
              disabled={status === "loading"}
              className={selectClass}
            >
              {COUNTRY_CODES.map((c) => (
                <option key={c.code} value={c.code} className={optionClass}>
                  {c.label} {c.code}
                </option>
              ))}
            </select>
            <span
              aria-hidden
              className={`pointer-events-none absolute bottom-3.5 text-sm ${accent.text} ${olive ? "right-3" : "right-0"}`}
            >
              ▾
            </span>
          </div>
          <input
            id="contact-phone"
            type="tel"
            name="phone"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="9876543210"
            disabled={status === "loading"}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "contact-phone-error" : undefined}
            onFocus={() => {
              import("../lib/phone").then((m) => (phoneLib.current = m));
            }}
            onPaste={(e) => {
              // A pasted "+<code> <number>" would lose its "+" and merge the
              // code into the number, so split it: number here, code in the picker.
              const text = e.clipboardData.getData("text").trim();
              const parsed =
                text.startsWith("+") &&
                phoneLib.current?.parseMobile(countryCode, text);
              const code = parsed && `+${parsed.countryCallingCode}`;
              if (!parsed || !COUNTRY_CODES.some((c) => c.code === code)) return;
              e.preventDefault();
              e.currentTarget.value = parsed.nationalNumber;
              lastPhone.current = parsed.nationalNumber;
              setCountryCode(code);
              clearError("phone");
            }}
            onChange={(e) => {
              const input = e.currentTarget;
              const value = input.value.replace(/\D/g, "");
              // Refuse new input, never remove digits already typed. 15 digits
              // is the global maximum for any phone number (E.164).
              if (value.replace(/\D/g, "").length > 15) {
                input.value = lastPhone.current;
                setErrors((prev) => ({
                  ...prev,
                  phone: "Please use 15 digits or fewer.",
                }));
                return;
              }
              if (
                phoneLib.current?.isPastFullNumber(
                  countryCode,
                  lastPhone.current,
                  value,
                )
              ) {
                input.value = lastPhone.current;
                return;
              }
              input.value = value;
              lastPhone.current = value;
              clearError("phone");
            }}
            onBlur={(e) => {
              const value = e.currentTarget.value.trim();
              if (
                value &&
                phoneLib.current &&
                !phoneLib.current.parseMobile(countryCode, value)
              ) {
                setErrors((prev) => ({ ...prev, phone: PHONE_ERROR }));
              }
            }}
            className={`${inputClass(!!errors.phone)} flex-1`}
          />
        </div>
        {errors.phone && (
          <p id="contact-phone-error" role="alert" className={errorTextClass}>
            {errors.phone}
          </p>
        )}
      </div>

      {!subject && (
        <div className="mt-8">
          <label htmlFor="contact-type" className={labelClass}>
            What&apos;s this about?
          </label>
          <div className="relative">
            <select
              id="contact-type"
              name="type"
              defaultValue=""
              disabled={status === "loading"}
              className={`${selectClass} w-full`}
            >
              <option value="" className={optionClass}>
                Select one (optional)
              </option>
              <option value="Scheduled expedition" className={optionClass}>
                Scheduled expedition
              </option>
              <option value="Tailor-made safari" className={optionClass}>
                Tailor-made safari
              </option>
              <option value="Prints & photography" className={optionClass}>
                Prints &amp; photography
              </option>
              <option value="Other" className={optionClass}>
                Other
              </option>
            </select>
            <span
              aria-hidden
              className={`pointer-events-none absolute bottom-3.5 text-sm ${accent.text} ${olive ? "right-3" : "right-0"}`}
            >
              ▾
            </span>
          </div>
        </div>
      )}

      <div className="mt-8">
        <label htmlFor="contact-message" className={labelClass}>
          Your Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          disabled={status === "loading"}
          defaultValue={defaultMessage}
          placeholder="Where would you like to go, when, and what do you hope to see?"
          aria-invalid={!!errors.message}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          onChange={() => clearError("message")}
          className={`${inputClass(!!errors.message)} resize-none leading-relaxed`}
        />
        {errors.message && (
          <p
            id="contact-message-error"
            role="alert"
            className={errorTextClass}
          >
            {errors.message}
          </p>
        )}
      </div>

      <div className="mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
        {status === "error" && (
          <p
            className={`text-sm sm:mr-auto ${
              isLight ? "text-red-600" : "text-red-400"
            }`}
          >
            {submitError}{" "}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-sage transition-colors"
            >
              Or message us on WhatsApp.
            </a>
          </p>
        )}
        <button
          type="submit"
          disabled={status === "loading"}
          className={`group inline-flex min-h-[44px] items-center justify-center gap-2 border px-7 py-3 ${ctaType} transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${
            olive
              ? `${accent.button} ${focusDual}`
              : `border-sage hover:bg-sage hover:text-charcoal ${isLight ? "text-charcoal" : "text-sage"}`
          }`}
        >
          {status === "loading" ? (
            <span className={`inline-block h-3 w-3 border ${accent.border} border-t-transparent rounded-full animate-spin`} />
          ) : (
            <>
              Send enquiry <Arrow />
            </>
          )}
        </button>
      </div>
      <p
        className={`mt-4 text-sm sm:text-right ${
          isLight ? "text-smoke" : "text-white/50"
        }`}
      >
        By enquiring you agree to our{" "}
        <Link
          href="/terms"
          className="underline underline-offset-2 hover:text-sage transition-colors"
        >
          Terms &amp; Conditions
        </Link>
        .
      </p>
    </form>
  );
}
