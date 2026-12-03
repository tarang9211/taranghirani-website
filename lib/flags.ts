// Feature flags. Shared by proxy.ts (server) and components (client), so this
// file must stay free of server-only imports such as @vercel/edge-config.
//
// The new home page lives at pages/home-v2.tsx and is served at "/" by
// proxy.ts when either:
//   - the Edge Config item NEW_HOME_EDGE_KEY is true (everyone), or
//   - the visitor has the preview cookie (set via /?preview=new-home).
// See ARCHITECTURE.md → Feature flags for the launch and rollback steps.

export const NEW_HOME_ROUTE = "/home-v2";
export const NEW_HOME_EDGE_KEY = "newHome";
export const NEW_HOME_COOKIE = "asili_new_home";
export const NEW_HOME_PREVIEW_PARAM = "preview";
export const NEW_HOME_PREVIEW_ON = "new-home";
export const NEW_HOME_PREVIEW_OFF = "off";

// Under the proxy rewrite, useRouter().pathname is the page file
// ("/home-v2") while the browser shows "/". Anything that treats the home
// page specially should check both.
export function isHomeRoute(pathname: string): boolean {
  return pathname === "/" || pathname === NEW_HOME_ROUTE;
}

// The public path for router.asPath, without query or hash. The redesign is
// prerendered at /home-v2, so asPath is "/home-v2" in its static HTML and "/"
// after hydration. Map it to "/" so the canonical URL, og:url and nav state
// are the same in both and never expose /home-v2.
export function publicPath(asPath: string): string {
  const path = asPath.split(/[?#]/)[0];
  return path === NEW_HOME_ROUTE ? "/" : path;
}
