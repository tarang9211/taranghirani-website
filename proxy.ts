import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { get } from "@vercel/edge-config";
import {
  NEW_HOME_COOKIE,
  NEW_HOME_EDGE_KEY,
  NEW_HOME_PREVIEW_OFF,
  NEW_HOME_PREVIEW_ON,
  NEW_HOME_PREVIEW_PARAM,
  NEW_HOME_ROUTE,
} from "./lib/flags";

const PREVIEW_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

// The global switch. Fails safe: no EDGE_CONFIG connection (local dev, a
// misconfigured project) or any read error keeps the current home page.
async function newHomeForEveryone(): Promise<boolean> {
  if (!process.env.EDGE_CONFIG) return false;
  try {
    return (await get<boolean>(NEW_HOME_EDGE_KEY)) === true;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  // Client-side navigations fetch /_next/data/<build>/<page>.json; Next
  // normalises those to the page path and marks them with this header.
  const isDataRequest = request.headers.has("x-nextjs-data");

  if (pathname === NEW_HOME_ROUTE) {
    // Never a second indexable URL for the home page. Data requests for the
    // rewritten page must pass through, or client navigation to "/" breaks.
    if (isDataRequest) {
      const res = NextResponse.next();
      res.headers.set("X-Robots-Tag", "noindex");
      return res;
    }
    return NextResponse.redirect(new URL("/", request.url), 308);
  }

  // pathname === "/"
  const preview = searchParams.get(NEW_HOME_PREVIEW_PARAM);
  if (preview === NEW_HOME_PREVIEW_ON || preview === NEW_HOME_PREVIEW_OFF) {
    const clean = request.nextUrl.clone();
    clean.searchParams.delete(NEW_HOME_PREVIEW_PARAM);
    const response = NextResponse.redirect(clean, 307);
    if (preview === NEW_HOME_PREVIEW_ON) {
      response.cookies.set(NEW_HOME_COOKIE, "1", {
        path: "/",
        maxAge: PREVIEW_COOKIE_MAX_AGE,
        httpOnly: true,
        sameSite: "lax",
        secure: request.nextUrl.protocol === "https:",
      });
    } else {
      response.cookies.delete(NEW_HOME_COOKIE);
    }
    return response;
  }

  const hasPreviewCookie = request.cookies.get(NEW_HOME_COOKIE)?.value === "1";
  if (hasPreviewCookie || (await newHomeForEveryone())) {
    const target = request.nextUrl.clone();
    target.pathname = NEW_HOME_ROUTE;
    return NextResponse.rewrite(target);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/home-v2"],
};
