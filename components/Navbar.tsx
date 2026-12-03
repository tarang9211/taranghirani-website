import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { Menu, X, ChevronDown } from "lucide-react";
import { destinationsByCountry } from "../lib/expeditions";
import { SITE_NAME } from "../lib/constants";
import { NEW_HOME_ROUTE, publicPath } from "../lib/flags";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/destinations", label: "Expeditions" },
  { href: "/gallery", label: "Gallery" },
  // Only once at least one guest story is published. The flag is inlined at
  // build time from lib/testimonials.json (see next.config.js) so the quotes
  // themselves never ship in the shared bundle.
  ...(process.env.NEXT_PUBLIC_HAS_TESTIMONIALS === "true"
    ? [{ href: "/testimonials", label: "Testimonials" }]
    : []),
  { href: "/blog", label: "Field Notes" },
];

const expeditionGroups = destinationsByCountry();

// Promoted to a CTA pill. Swap to the /destinations item to drive the funnel top instead.
const ctaItem = { href: "/contact", label: "Contact" };

const isActivePath = (currentPath: string, href: string) =>
  currentPath === href || (href !== "/" && currentPath.startsWith(href + "/"));

const getLinkClasses = (
  currentPath: string,
  href: string,
  scrolled: boolean,
) => {
  const isActive = isActivePath(currentPath, href);
  const baseClasses =
    "relative inline-flex items-center py-1 font-display tracking-nav uppercase text-sm transition-colors after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-sage after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100";
  const inactiveClasses = scrolled
    ? "text-smoke hover:text-charcoal"
    : "text-white/80 hover:text-white";
  const activeClasses = scrolled
    ? "text-charcoal font-medium after:scale-x-100"
    : "text-white font-medium after:scale-x-100";

  return `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`;
};

// DESIGN.md button: slim rectangle, 1px sage border, no fill, no shadow, no lift
const getCtaClasses = (scrolled: boolean) =>
  `inline-flex items-center border border-sage px-5 py-2 font-display tracking-nav uppercase text-sm transition-colors duration-300 hover:bg-sage hover:text-charcoal ${
    scrolled ? "text-charcoal" : "text-sage"
  }`;

const Navbar: React.FC = () => {
  // asPath, not pathname: on dynamic routes pathname is the template
  // ("/destinations/[slug]"), which would never match a destination link.
  const router = useRouter();
  const pathname = publicPath(router.asPath);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isHome = pathname === "/";

  useEffect(() => {
    if (!isHome) {
      setScrolled(true);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [mobileOpen]);

  const toggleMobile = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);

  // The current home hero carries its own wordmark, so the nav hides its logo
  // there until scroll. The redesigned home (served at "/" from
  // pages/home-v2.tsx by proxy.ts) has no wordmark in its hero, so keep it.
  const hidesLogoAtTop = isHome && router.pathname !== NEW_HOME_ROUTE;
  const wordmarkHidden = hidesLogoAtTop && !scrolled && !mobileOpen;
  const textColorMuted =
    scrolled || mobileOpen
      ? "text-smoke/60 hover:text-charcoal"
      : "text-white/60 hover:text-white";

  return (
    <nav
      className={`fixed top-0 z-50 w-full transition-all duration-500 ${
        scrolled || mobileOpen
          ? "border-b border-black/5 bg-white/90 backdrop-blur-md"
          : // bg-origin-border: otherwise the gradient, sized to the padding
            // box, repeats into the 1px transparent border as a dark line.
            "border-b border-transparent bg-gradient-to-b from-black/50 to-transparent bg-origin-border"
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between py-5 px-6">
        <Link
          href="/"
          tabIndex={wordmarkHidden ? -1 : undefined}
          aria-hidden={wordmarkHidden || undefined}
          className={`block transition-all duration-500 ${
            scrolled || mobileOpen
              ? "opacity-100 hover:opacity-80"
              : hidesLogoAtTop
                ? "opacity-0 pointer-events-none"
                : "opacity-100 hover:opacity-80"
          }`}
        >
          {/* Logo mark only, pre-sized at 4x and served as-is to stay sharp. */}
          <Image
            src="/brand/asili-safaris-mark-nav.png"
            alt={SITE_NAME}
            width={159}
            height={144}
            unoptimized
            className="h-8 w-auto md:h-9"
          />
        </Link>

        {/* Desktop links */}
        <div className="hidden lg:flex items-center space-x-8 whitespace-nowrap">
          {navItems.map(({ href, label }) =>
            href === "/destinations" && expeditionGroups.length > 0 ? (
              <div key={href} className="group relative">
                <Link
                  href={href}
                  className={`${getLinkClasses(pathname, href, scrolled)} gap-1`}
                  aria-haspopup="true"
                  aria-current={pathname === href ? "page" : undefined}
                >
                  {label}
                  <ChevronDown
                    size={14}
                    strokeWidth={2}
                    aria-hidden
                    className="transition-transform duration-300 group-hover:rotate-180"
                  />
                </Link>

                {/* Dropdown panel — revealed on hover or keyboard focus */}
                <div className="invisible absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-4 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="overflow-hidden rounded-lg border border-charcoal/10 bg-white/95 p-2 shadow-lg backdrop-blur-md">
                    {expeditionGroups.map((group) => (
                      <div key={group.country} className="mt-1">
                        <p className="px-3 pb-1 pt-2 text-xs font-medium uppercase tracking-eyebrow text-sage">
                          {group.country}
                        </p>
                        {group.items.map((d) => (
                          <Link
                            key={d.slug}
                            href={`/destinations/${d.slug}`}
                            className="block rounded px-3 py-2 transition-colors hover:bg-paper"
                            aria-current={
                              pathname === `/destinations/${d.slug}`
                                ? "page"
                                : undefined
                            }
                          >
                            <span className="block font-display text-sm text-charcoal">
                              {d.location}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={href}
                href={href}
                className={getLinkClasses(pathname, href, scrolled)}
                aria-current={pathname === href ? "page" : undefined}
              >
                {label}
              </Link>
            ),
          )}
          <Link
            href={ctaItem.href}
            className={getCtaClasses(scrolled)}
            aria-current={pathname === ctaItem.href ? "page" : undefined}
          >
            {ctaItem.label}
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={toggleMobile}
          className={`lg:hidden p-2 -mr-2 transition-colors ${textColorMuted}`}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X size={22} strokeWidth={1.5} />
          ) : (
            <Menu size={22} strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-black/5 bg-white/90 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-1">
            {navItems.map(({ href, label }) => (
              <React.Fragment key={href}>
                <Link
                  href={href}
                  className={`block py-3 font-display tracking-nav uppercase text-base transition-colors ${
                    isActivePath(pathname, href)
                      ? "text-charcoal font-medium"
                      : "text-smoke hover:text-charcoal"
                  }`}
                  aria-current={
                    isActivePath(pathname, href) ? "page" : undefined
                  }
                >
                  {label}
                </Link>
                {href === "/destinations" &&
                  expeditionGroups.flatMap((group) =>
                    group.items.map((d) => (
                      <Link
                        key={d.slug}
                        href={`/destinations/${d.slug}`}
                        className={`block border-l border-charcoal/10 py-2 pl-4 transition-colors ${
                          pathname === `/destinations/${d.slug}`
                            ? "text-charcoal"
                            : "text-smoke hover:text-charcoal"
                        }`}
                        aria-current={
                          pathname === `/destinations/${d.slug}`
                            ? "page"
                            : undefined
                        }
                      >
                        <span className="block text-sm">{d.location}</span>
                      </Link>
                    )),
                  )}
              </React.Fragment>
            ))}
            <Link
              href={ctaItem.href}
              className="mt-3 block w-full border border-sage px-5 py-3 text-center font-display tracking-nav uppercase text-base text-charcoal transition-colors duration-300 hover:bg-sage"
              aria-current={pathname === ctaItem.href ? "page" : undefined}
            >
              {ctaItem.label}
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
