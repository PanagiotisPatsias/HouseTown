"use client";

import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, LOCALE_LABELS, LOCALES, type Locale } from "@/lib/i18n/config";

// Saves the choice for a year, so the next visit to "/" opens this language.
function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

// ΕΛ · EN · DE. Switching keeps the visitor on the same page (and filters):
// /el/assets/19?x=1 -> /en/assets/19?x=1. The choice is saved in a cookie,
// so the next visit to "/" opens the same language.
export default function LanguageSwitcher({ current, label }: { current: Locale; label: string }) {
  const router = useRouter();

  function switchTo(e: React.MouseEvent<HTMLAnchorElement>, locale: Locale) {
    e.preventDefault();
    rememberLocale(locale);
    const { pathname, search, hash } = window.location;
    router.push(pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${locale}`) + search + hash);
  }

  return (
    <nav aria-label={label} className="flex items-center rounded-full border border-white/15 p-0.5 text-xs font-semibold">
      {LOCALES.map((locale) => (
        <a
          key={locale}
          href={`/${locale}`}
          hrefLang={locale}
          lang={locale}
          title={LOCALE_LABELS[locale].name}
          aria-current={locale === current ? "true" : undefined}
          onClick={(e) => switchTo(e, locale)}
          className={`rounded-full px-2.5 py-1 transition ${
            locale === current ? "bg-copper text-ink" : "text-gray-300 hover:text-white"
          }`}
        >
          {LOCALE_LABELS[locale].short}
        </a>
      ))}
    </nav>
  );
}
