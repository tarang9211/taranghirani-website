// Guided CLI for adding an expedition destination to lib/destinations.json.
// The entry renders at /destinations/<slug> through the shared template in
// pages/destinations/[slug].tsx, and shows up in the nav, home page and
// /destinations listing once it has an open or sold-out departure.
//
//   yarn destination:add
//
// After adding: `yarn build` regenerates public/sitemap*.xml; commit
// lib/destinations.json together with the sitemap files.
//
// To add dates to an existing destination, edit its `departures` in
// lib/destinations.json directly.
//
// After the name and country, the script researches the place (needs the
// `claude` CLI) and offers the results as defaults. Page copy is asked last and
// is drafted from the research plus the trip details you entered. Press Enter
// to accept a suggestion.

import * as fs from "fs/promises";
import * as path from "path";
import * as readline from "readline";
import { stdin as input, stdout as output } from "process";
import { COUNTRY_ORDER, HIGHLIGHT_ICONS } from "../lib/expeditions";
import type {
  Departure,
  DepartureStatus,
  Destination,
  DestinationPage,
  Highlight,
  HighlightIcon,
} from "../lib/expeditions";
import {
  researchDestination,
  writeCopy,
  type Copy,
  type Research,
} from "./research-destination";

const DATA_FILE = path.join(process.cwd(), "lib", "destinations.json");
const STATUSES: readonly DepartureStatus[] = ["open", "sold-out", "expired"];
const MONTH_IDS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
// Defaults per country for the schema.org Event. Extend alongside COUNTRY_ORDER.
const COUNTRY_DEFAULTS: Record<string, { code: string; offset: string }> = {
  India: { code: "IN", offset: "+05:30" },
  Kenya: { code: "KE", offset: "+03:00" },
};

async function readData(): Promise<Destination[]> {
  const parsed = JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
  if (!Array.isArray(parsed))
    throw new Error(`${DATA_FILE} is not a JSON array`);
  return parsed as Destination[];
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isISODate(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

const isCloudinary = (s: string) => /^https:\/\/res\.cloudinary\.com\//.test(s);

async function main() {
  const rl = readline.createInterface({ input, output });
  // Read lines through the iterator rather than rl.question so piped input
  // isn't dropped between prompts.
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (q: string, fallback = "") => {
    output.write(fallback ? `${q} [${fallback}] ` : `${q} `);
    const next = await lines.next();
    if (next.done) throw new Error("\nInput ended before all fields were set.");
    return next.value.trim() || fallback;
  };
  const askValid = async (
    q: string,
    valid: (a: string) => boolean,
    hint: string,
    fallback = "",
  ) => {
    for (;;) {
      const a = await ask(q, fallback);
      if (a && valid(a)) return a;
      console.log(`  ${hint}`);
    }
  };
  const askRequired = (q: string, fallback = "") =>
    askValid(q, () => true, "This field is required.", fallback);
  const askYesNo = async (q: string, def: boolean) => {
    const a = (await ask(`${q} (${def ? "Y/n" : "y/N"})`)).toLowerCase();
    if (!a) return def;
    return a.startsWith("y");
  };
  const askChoice = async <T extends string>(
    q: string,
    options: readonly T[],
    def?: T,
  ) => {
    for (;;) {
      options.forEach((o, i) => console.log(`  ${i + 1}. ${o}`));
      const a = await ask(q, def ? String(options.indexOf(def) + 1) : "");
      const idx = Number(a) - 1;
      if (Number.isInteger(idx) && options[idx] !== undefined)
        return options[idx];
      const byName = options.find((o) => o.toLowerCase() === a.toLowerCase());
      if (byName) return byName;
      console.log("  Pick a number from the list.");
    }
  };
  // One item per line, finished by an empty line; at least one required.
  // With a suggestion, an empty first line accepts it.
  const askList = async (q: string, suggestion?: string[]) => {
    console.log(`${q} (one per line, finish with an empty line)`);
    if (suggestion?.length) {
      console.log("  Suggested:");
      suggestion.forEach((p) => console.log(`  > ${p}`));
      console.log("  Press Enter to use these, or type your own.");
    }
    const items: string[] = [];
    for (;;) {
      const line = await ask(">");
      if (!line && !items.length && suggestion?.length) return suggestion;
      if (!line && items.length > 0) return items;
      if (line) items.push(line);
    }
  };
  // "Label | text" pairs, e.g. "Length | 3 nights / 4 days".
  const askPairs = async (q: string) => {
    for (;;) {
      const raw = await askList(`${q}, as "left | right"`);
      const pairs = raw.map((l) => l.split("|").map((s) => s.trim()));
      if (pairs.every((p) => p.length === 2 && p[0] && p[1])) return pairs;
      console.log(
        '  Every line needs exactly one "|" with text on both sides.',
      );
    }
  };

  try {
    const existing = await readData();
    const slugs = new Set(existing.map((d) => d.slug));

    console.log(
      "Add an expedition destination. Every field below appears on the public page,",
    );
    console.log(
      "so use real trip details. Paragraphs accept [link text](/path).\n",
    );

    console.log("— Basics");
    const name = await askRequired('Name, e.g. "Panna":');
    const slug = await askValid(
      "Slug (URL: /destinations/<slug>):",
      (s) => /^[a-z0-9-]+$/.test(s) && !slugs.has(s),
      "Lowercase letters, digits and hyphens only, and not already in use.",
      slugify(name),
    );
    const country = await askChoice(
      "Country (number; add new ones to COUNTRY_ORDER in lib/expeditions.ts first):",
      COUNTRY_ORDER,
    );

    let r: Research | undefined;
    console.log(
      `\nResearching ${name} (flora, fauna, history). This can take a few minutes...`,
    );
    try {
      r = await researchDestination(name, country);
      const show = (title: string, notes: string[]) => {
        console.log(`\n${title}:`);
        notes.forEach((n) => console.log(`  - ${n}`));
      };
      show("Flora", r.findings.flora);
      show("Fauna", r.findings.fauna);
      show("History", r.findings.history);
      show("Sources", r.sources);
      console.log(
        "\nCheck these facts. Suggestions appear as defaults below.\n",
      );
    } catch (err) {
      console.log(
        `  Research failed, continuing without suggestions: ${err instanceof Error ? err.message : err}\n`,
      );
    }
    const location = await askRequired(
      'Short location for cards, e.g. "Panna, MP":',
      r?.location,
    );
    const fullLocation = await askRequired(
      'Full location for title, h1 and breadcrumb, e.g. "Panna, Madhya Pradesh":',
      r?.fullLocation,
    );
    const tagline = await askRequired(
      'Card tagline, one sentence, e.g. "A quiet tiger reserve on the Ken river, and one of Indian conservation\'s great comeback stories.":',
    );
    const safaris = Number(
      await askValid(
        "Safaris included (departures can override this):",
        (s) => /^[1-9]\d*$/.test(s),
        "A whole number.",
      ),
    );

    console.log("\n— Images (res.cloudinary.com URLs)");
    const image = await askValid(
      "Hero image URL:",
      isCloudinary,
      "Must be an https://res.cloudinary.com/ URL.",
    );
    const imageAlt = await askRequired(
      "Hero image alt text (what's in the frame):",
    );
    const ogDefault = image.includes("/upload/f_auto,q_auto/")
      ? image.replace(
          "/upload/f_auto,q_auto/",
          "/upload/w_1200,h_630,c_fill,f_jpg,q_auto/",
        )
      : "";
    const ogImage = await askValid(
      "Social share image URL (1200×630):",
      isCloudinary,
      "Must be an https://res.cloudinary.com/ URL.",
      ogDefault,
    );

    console.log(
      '\n— Itinerary (one block per day or day range, e.g. "Day 1" / "Days 2–3")',
    );
    const itinerary: DestinationPage["itinerary"] = [];
    for (;;) {
      const day = await ask(
        itinerary.length
          ? "Next block label (Enter to finish):"
          : "Block label:",
      );
      if (!day) {
        if (itinerary.length) break;
        console.log("  Add at least one block.");
        continue;
      }
      const title = await askRequired('Block title, e.g. "Arrival":');
      const items = (
        await askPairs("Schedule, e.g. 3:00 pm | Evening safari")
      ).map(([time, text]) => ({ time, text }));
      itinerary.push({ day, title, items });
    }

    console.log("\n— Lists");
    const included = await askList("Included");
    const notIncluded = await askList("Not included");
    const goodToKnow = await askList("Good to know");
    const facts = (
      await askPairs(
        "Essentials card facts, e.g. Accommodation | Single room, Nearest airport | Khajuraho (HJR) (dates, duration, safaris, group and price are added by the page)",
      )
    ).map(([label, value]) => ({ label, value }));
    const price = await askRequired(
      "Price shown on the card:",
      "Available on request",
    );

    console.log("\n— Getting there");
    const gettingIntro = await askRequired(
      "Intro (nearest airport, suggested routing):",
      r?.gettingThereIntro,
    );
    const routes = (
      await askPairs(
        "Routes, e.g. Out | Pune (PNQ) → Khajuraho (HJR), via Delhi",
      )
    ).map(([label, text]) => ({ label, text }));

    console.log("\n— Search listing details (schema.org Event)");
    const defaults = COUNTRY_DEFAULTS[country] ?? { code: "", offset: "" };
    const time = (q: string) =>
      askValid(q, (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s), "Use 24h HH:MM.");
    const startClock = await time("Day 1 arrival time (24h HH:MM):");
    const endClock = await time("Last-day departure time (24h HH:MM):");
    const offset = await askValid(
      "UTC offset:",
      (s) => /^[+-]\d{2}:\d{2}$/.test(s),
      'Use the form "+05:30".',
      defaults.offset,
    );
    const enquiriesOpen = await askValid(
      "Enquiries open from (YYYY-MM-DD):",
      isISODate,
      "Use a real YYYY-MM-DD date.",
      new Date().toISOString().slice(0, 10),
    );
    const placeName = await askRequired(
      'Place name, e.g. "Panna Tiger Reserve":',
      r?.placeName,
    );
    const addressLocality = await askRequired(
      "Town / locality:",
      r?.addressLocality,
    );
    const addressRegion = await askRequired(
      "State / region:",
      r?.addressRegion,
    );
    const addressCountry = await askValid(
      "Country code (2 letters):",
      (s) => /^[A-Z]{2}$/.test(s),
      'Two capital letters, e.g. "IN".',
      defaults.code,
    );
    const coord = (q: string, max: number, suggested?: number) =>
      askValid(
        q,
        (s) => s.trim() !== "" && Math.abs(Number(s)) <= max,
        `A number between -${max} and ${max}.`,
        suggested === undefined ? "" : String(suggested),
      ).then(Number);
    const latitude = await coord("Latitude:", 90, r?.latitude);
    const longitude = await coord("Longitude:", 180, r?.longitude);

    console.log("\n— Departures");
    const departures: Departure[] = [];
    for (;;) {
      const startDate = await askValid(
        "Start date (YYYY-MM-DD):",
        isISODate,
        "Use a real YYYY-MM-DD date.",
      );
      const endDate = await askValid(
        "End date (YYYY-MM-DD):",
        (s) => isISODate(s) && s >= startDate,
        "Use a real YYYY-MM-DD date on or after the start date.",
      );
      const status = await askChoice("Status (number):", STATUSES, "open");
      const maxParticipants = Number(
        await askValid(
          "Max participants:",
          (s) => /^[1-9]\d*$/.test(s),
          "A whole number.",
          "6",
        ),
      );
      const seasonNote = await ask(
        "Season note for the dates card (Enter to skip):",
      );
      const depSafaris = await askValid(
        `Safaris on this departure (Enter for ${safaris}):`,
        (s) => /^[1-9]\d*$/.test(s),
        "A whole number.",
        String(safaris),
      );
      const onRequest = await ask(
        "Extra safaris available on request (Enter to skip):",
      );
      const bookBy = await askValid(
        "Book by date, YYYY-MM-DD (Enter to skip):",
        (s) => s === "-" || (isISODate(s) && s < startDate),
        "Use a real YYYY-MM-DD date before the start date.",
        "-",
      );
      const ids = new Set(departures.map((d) => d.id));
      const id = await askValid(
        "Departure id (page anchor):",
        (s) => /^[a-z0-9-]+$/.test(s) && !ids.has(s),
        "Lowercase letters, digits and hyphens only, unique per destination.",
        `${MONTH_IDS[Number(startDate.slice(5, 7)) - 1]}-${startDate.slice(0, 4)}`,
      );
      departures.push({
        id,
        startDate,
        endDate,
        status,
        maxParticipants,
        ...(seasonNote ? { seasonNote } : {}),
        ...(Number(depSafaris) !== safaris ? { safaris: Number(depSafaris) } : {}),
        ...(/^[1-9]\d*$/.test(onRequest)
          ? { safarisOnRequest: Number(onRequest) }
          : {}),
        ...(bookBy !== "-" ? { bookBy } : {}),
      });
      if (Number(depSafaris) !== safaris)
        console.log(
          "  This departure differs from the default. If its days differ too, add its own `itinerary` in lib/destinations.json.",
        );
      if (!(await askYesNo("Add another departure?", false))) break;
    }

    console.log("\n— Page copy");
    let copy: Copy | undefined;
    console.log("Writing suggested copy from your trip details...");
    try {
      copy = await writeCopy({
        research: r,
        trip: {
          name,
          country,
          fullLocation,
          tagline,
          safaris,
          itinerary,
          included,
          notIncluded,
          goodToKnow,
          facts,
          price,
          departures,
        },
        toneExamples: existing.map((d) => ({
          name: d.name,
          intro: [d.page.hero.lead, ...d.page.overview.paragraphs],
          why: d.highlights.map((h) => `${h.title}. ${h.text}`),
          howTheDaysRun: [
            d.page.journey.first.text,
            d.page.journey.middle.text,
            d.page.journey.last.text,
          ],
        })),
      });
    } catch (err) {
      console.log(
        `  Copy suggestions failed, continuing without them: ${err instanceof Error ? err.message : err}`,
      );
    }
    const seoTitle = await askValid(
      "Page title for search results, keyword first, brand included, 60 characters at most:",
      (v) => v.length <= 60,
      "Keep it to 60 characters or fewer.",
      `${name} Tiger Safari & Photography Tour | Asili Safaris`,
    );
    const metaLead = await askRequired(
      'Meta description lead, ~100 chars, no trip length (it varies by departure), e.g. "A safari and photography expedition in Panna, Madhya Pradesh, with in-field guidance.":',
      copy?.metaLead,
    );
    if (metaLead.length > 110)
      console.log(
        "  Note: the next-departure line is appended; keep the lead under ~110 characters.",
      );
    if (copy?.why?.length) {
      console.log(`\nResearch notes on ${name}, for the highlights below:`);
      copy.why.forEach((p) => console.log(`  ${p}`));
    }
    const arriveVia = await askRequired(
      'Arrive via, the town or airport guests travel to, e.g. "Khajuraho":',
    );

    console.log("\n— Hero");
    const heroImage = await askValid(
      "Hero photograph URL:",
      isCloudinary,
      "Must be an https://res.cloudinary.com/ URL.",
      image,
    );
    const heroAlt = await askRequired("Hero alt text:", imageAlt);
    const heroPosition = await askRequired(
      'Hero crop focus (CSS object-position), e.g. "50% 72%":',
      "50% 50%",
    );
    const heroCredit = await askRequired(
      'Hero caption, before "Photograph by Tarang Hirani", e.g. "Sunset over the Ken, Panna":',
    );
    const heroLead = await askRequired(
      "Hero lead, one sentence under the title:",
    );

    console.log("\n— Overview");
    const overviewHeading = await askRequired(
      'Overview heading, plain part, e.g. "When the forest is dry,":',
    );
    const overviewItalic = await askRequired(
      'Overview heading, italic part, e.g. "everything comes to the river.":',
    );
    const overviewParagraphs = await askList(
      "Overview paragraphs (two short ones)",
      copy?.intro,
    );
    const expectLead = await askRequired(
      '"What can you expect?" lead line:',
    );
    const expectItems = await askList('"What can you expect?" bullets');

    console.log("\n— The shape of the journey (labels come from the dates)");
    const step = async (which: string) => ({
      title: await askRequired(`${which} title:`),
      text: await askRequired(`${which} text:`),
    });
    const journey = {
      first: await step("Arrival day"),
      middle: await step("The days between"),
      last: await step("Last day"),
    };
    const dayRhythm = (
      await askPairs('"A day in the forest" times, e.g. 6:00 | Morning safari')
    ).map(([time, label]) => ({ time, label }));

    console.log("\n— Photography band");
    const cameraHeading = await askRequired(
      "Heading, plain part:",
      "Help with your camera,",
    );
    const cameraItalic = await askRequired(
      "Heading, italic part:",
      "when you want it.",
    );
    const cameraLead = await askRequired("Lead line:");
    const cameraItems = await askList("Bullets");
    const cameraImage = await askValid(
      "Photograph URL:",
      isCloudinary,
      "Must be an https://res.cloudinary.com/ URL.",
      image,
    );
    const cameraAlt = await askRequired("Photograph alt text:", imageAlt);
    const cameraCaption = await askRequired(
      'Caption, before "Photograph by Tarang Hirani":',
    );
    const closing = await askRequired(
      'Closing band heading, e.g. "Meet the Ken in April.":',
    );

    console.log("\n— Highlights: exactly 4 cards");
    const highlights: Highlight[] = [];
    while (highlights.length < 4) {
      const n = highlights.length + 1;
      const icon = await askChoice(
        `Highlight ${n} icon (number):`,
        HIGHLIGHT_ICONS,
      );
      const title = await askRequired(`Highlight ${n} title:`);
      const text = await askRequired(`Highlight ${n} text (one or two lines):`);
      highlights.push({ icon: icon as HighlightIcon, title, text });
    }

    const entry: Destination = {
      slug,
      name,
      country,
      location,
      tagline,
      safaris,
      highlights,
      image,
      imageAlt,
      departures,
      page: {
        fullLocation,
        seoTitle,
        metaLead,
        ogImage,
        arriveVia,
        hero: {
          image: heroImage,
          alt: heroAlt,
          position: heroPosition,
          credit: heroCredit,
          lead: heroLead,
        },
        overview: {
          heading: overviewHeading,
          headingItalic: overviewItalic,
          paragraphs: overviewParagraphs,
        },
        expect: { lead: expectLead, items: expectItems },
        journey,
        dayRhythm,
        camera: {
          heading: cameraHeading,
          headingItalic: cameraItalic,
          lead: cameraLead,
          items: cameraItems,
          image: cameraImage,
          alt: cameraAlt,
          caption: cameraCaption,
        },
        closing,
        itinerary,
        included,
        notIncluded,
        goodToKnow,
        facts,
        price,
        gettingThere: { intro: gettingIntro, routes },
        event: {
          startTime: `${startClock}:00${offset}`,
          endTime: `${endClock}:00${offset}`,
          enquiriesOpen,
          placeName,
          addressLocality,
          addressRegion,
          addressCountry,
          latitude,
          longitude,
        },
      },
    };

    console.log("\n" + JSON.stringify(entry, null, 2) + "\n");
    if (!(await askYesNo("Append this to lib/destinations.json?", true))) {
      console.log("Nothing written.");
      return;
    }

    await fs.writeFile(
      DATA_FILE,
      JSON.stringify([...existing, entry], null, 2) + "\n",
      "utf8",
    );
    console.log(`\nAdded "${slug}" to lib/destinations.json.`);
    console.log(
      "Next: yarn build (regenerates the sitemap), then commit lib/destinations.json and public/sitemap*.xml.",
    );
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
