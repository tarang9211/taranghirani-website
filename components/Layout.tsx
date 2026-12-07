import React from "react";
import { useRouter } from "next/router";
import { Playfair_Display, Inter } from "next/font/google";
import Navbar from "./Navbar";
import Footer from "./Footer";
import FloatingWhatsApp from "./FloatingWhatsApp";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

// Body sans. One variable file per style covers every weight in use
// (300–600); italic is for attribution dates.
const inter = Inter({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-body",
  display: "swap",
});

interface LayoutProps {
  children?: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { pathname } = useRouter();
  // Pages whose hero runs under the transparent navbar.
  const isHome = pathname === "/" || pathname === "/testimonials";
  const isGallery = pathname === "/gallery";
  const isBlog = pathname.startsWith("/blog");
  const isContact = pathname === "/contact";
  const isTrip = pathname === "/destinations/[slug]";
  const needsTopPadding =
    !isHome && !isGallery && !isBlog && !isContact && !isTrip;

  return (
    <div
      className={`${playfair.variable} ${inter.variable} min-h-screen bg-paper text-charcoal font-body flex flex-col`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-sage focus:bg-charcoal focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      {/* Trip pages hide the navbar on scroll so the section menu has room. */}
      <Navbar hideOnScroll={pathname === "/destinations/[slug]"} />
      <main id="main" className={`flex-grow ${needsTopPadding ? "pt-24" : ""}`}>
        {children}
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
};

export default Layout;
