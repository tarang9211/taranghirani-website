import { Mail, MessageCircle, Phone } from "lucide-react";
import ContactForm from "../ContactForm";
import {
  EMAIL,
  EMAIL_MAILTO,
  PHONE_NUMBER_DISPLAY,
  PHONE_TEL,
  WHATSAPP_URL,
} from "../../lib/constants";
import { container } from "./styles";

const chip =
  "inline-flex min-h-[44px] items-center gap-2.5 border border-white/30 px-[18px] py-3 text-sm text-white transition-colors duration-300 hover:border-sage hover:text-sage focus:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-forest";

export default function EnquireSection({
  source = "home",
}: {
  // Tags the lead in the enquiry email. Defaults to the home page.
  source?: "home" | "workshops";
} = {}) {
  return (
    <section
      id="enquire"
      aria-labelledby="enquire-heading"
      className="scroll-mt-20 bg-forest text-white"
    >
      <div className={`${container} flex flex-wrap gap-16 py-24 md:gap-[72px] md:py-[140px]`}>
        <div className="flex flex-[1_1_360px] flex-col gap-6">
          <h2
            id="enquire-heading"
            className="font-display text-[2.125rem] font-medium leading-[1.08] md:text-5xl lg:text-[3.375rem]"
          >
            What do you hope to see?
          </h2>
          <p className="leading-[1.7] text-white/80">
            Share a few details and expect a reply within 48 hours, with
            ideas, dates and a tailored itinerary. Every conversation stays
            private.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={chip}>
              <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
              WhatsApp
            </a>
            <a href={PHONE_TEL} className={chip}>
              <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
              Call
            </a>
            <a href={EMAIL_MAILTO} className={chip}>
              <Mail size={18} strokeWidth={1.75} aria-hidden="true" />
              Email
            </a>
          </div>
          <p className="text-sm leading-relaxed text-white/60">
            {EMAIL} &middot; {PHONE_NUMBER_DISPLAY} &middot; Pune, India
          </p>
        </div>
        <div className="flex-[2_1_520px]">
          <ContactForm source={source} theme="dark" />
        </div>
      </div>
    </section>
  );
}
