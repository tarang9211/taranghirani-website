// Home page metadata, shared by the current home (pages/index.tsx) and the
// redesign behind the newHome flag (pages/home-v2.tsx), so search sees the
// same title, description and entity data whichever one is served at "/".
import {
  EMAIL,
  FOUNDER_JSON_LD,
  INSTAGRAM_URL,
  LOGO_URL,
  ORGANIZATION_ID,
  PHONE_TEL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "./constants";

// Entity data for search. The WebSite name is what Google shows as the site
// name in results; the Organization is the business, with the founder as the
// person behind it. Claims here must stay factual (see PRODUCT.md).
export const HOME_JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: "Asili",
    url: SITE_URL,
    publisher: { "@id": ORGANIZATION_ID },
  },
  {
    "@context": "https://schema.org",
    "@type": ["Organization", "TravelAgency"],
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    slogan: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: LOGO_URL },
    image:
      "https://res.cloudinary.com/duiyn8wll/image/upload/w_1200,h_630,c_fill,f_jpg,q_auto/_Z9_20251231_TMH_2311_wm_wyiafz",
    email: EMAIL,
    telephone: PHONE_TEL.replace("tel:", ""),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    areaServed: ["India", "Africa"],
    sameAs: [INSTAGRAM_URL],
    knowsAbout: [
      "Wildlife photography",
      "Wildlife safaris",
      "Tiger photography",
      "Photography expeditions",
    ],
    founder: FOUNDER_JSON_LD,
  },
];

export const HOME_PAGE_TITLE = "Wildlife Expeditions in India and Africa";
export const HOME_DESCRIPTION =
  "Small-group wildlife expeditions in India and Africa, hosted by photographer Tarang Hirani: unhurried days in the field and a photographer's eye for light.";
