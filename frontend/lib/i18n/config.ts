// The site's languages. Safe to import anywhere (server, browser, proxy).

export const LOCALES = ["el", "en", "de"] as const;
export type Locale = (typeof LOCALES)[number];

// Used when the visitor's browser asks for none of our languages.
export const DEFAULT_LOCALE: Locale = "el";

// Remembers the language the visitor picked, so "/" opens it next time.
export const LOCALE_COOKIE = "housetown_lang";

export function hasLocale(value: string | undefined | null): value is Locale {
  return LOCALES.includes(value as Locale);
}

// Shown in the language switcher.
export const LOCALE_LABELS: Record<Locale, { short: string; name: string }> = {
  el: { short: "ΕΛ", name: "Ελληνικά" },
  en: { short: "EN", name: "English" },
  de: { short: "DE", name: "Deutsch" },
};

// For number and price formatting (Intl): "120.000 €" in Greek/German, "€120,000" in English.
export const INTL_LOCALE: Record<Locale, string> = {
  el: "el-GR",
  en: "en-GB",
  de: "de-DE",
};

// Fills "{n} photos" with values: fill("{n} photos", { n: 3 }) -> "3 photos".
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
