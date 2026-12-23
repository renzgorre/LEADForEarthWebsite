const FALLBACK = "/admin";

// Where to go after admin sign-in. The value comes from the query string, so
// anything other than one of our own admin paths is ignored; otherwise a link
// to our login page could bounce someone to a lookalike site.
export function safeAdminCallback(value: unknown): string {
  if (typeof value !== "string") return FALLBACK;
  try {
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return FALLBACK;
    if (url.pathname === "/admin/login") return FALLBACK;
    if (url.pathname !== "/admin" && !url.pathname.startsWith("/admin/")) return FALLBACK;
    return url.pathname + url.search;
  } catch {
    return FALLBACK;
  }
}
