import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, hasLocale, LOCALE_COOKIE, type Locale } from "@/lib/i18n/config";

// Picks the visitor's language: the one they chose before (cookie), else the
// first of our languages their browser asks for (Accept-Language), else Greek.
function preferredLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (hasLocale(saved)) return saved;

  // "de-DE,de;q=0.9,en;q=0.8" -> ["de", "de", "en"] in order of preference
  const wanted = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: tag.toLowerCase().split("-")[0], q: q === undefined ? 1 : Number(q) };
    })
    .filter((x) => x.lang && !Number.isNaN(x.q))
    .sort((a, b) => b.q - a.q);

  return wanted.map((x) => x.lang).find((lang): lang is Locale => hasLocale(lang)) ?? DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Admin: a quick first check before any admin page renders. Without the
  // login cookie there is no point in rendering, so go straight to the login page.
  // The real check (is the token valid?) happens in requireAdmin and in the backend.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!request.cookies.has("housetown_admin")) {
      const login = new URL("/login", request.url);
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }
    return NextResponse.next();
  }

  // The login page belongs to the admin and has no language.
  if (pathname === "/login") return NextResponse.next();

  // Public pages live under /el, /en or /de. Anything else ("/", "/assets/19",
  // old links) gets the visitor's language in front: "/assets/19" -> "/el/assets/19".
  const first = pathname.split("/")[1];
  if (hasLocale(first)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${preferredLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Everything except Next.js internals and files like /logo.png or /favicon.ico.
  matcher: ["/((?!_next/|.*\\.[a-zA-Z0-9]+$).*)"],
};
