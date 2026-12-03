const testimonials = require("./lib/testimonials.json");

// /testimonials redirects to the home page (and the nav item is hidden) until
// at least one entry is published, so keep it out of the sitemap until then.
// Mirrors the `published` check in lib/testimonials.ts.
const hasTestimonials = testimonials.some((t) => t.published === true);

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: "https://www.asilisafaris.in",
  generateRobotsTxt: false,
  outDir: "public",
  // /terms is noindex, so keep it out of the sitemap too.
  // /home-v2 is the redesigned home page, only ever served at "/" (proxy.ts).
  exclude: [
    "/terms",
    "/home-v2",
    ...(hasTestimonials ? [] : ["/testimonials"]),
  ],
};
