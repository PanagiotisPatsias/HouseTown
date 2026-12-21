// All texts, by language. Safe to import in Client Components too:
// the three files are small (a few KB).
import type { Locale } from "./config";
import de from "./de";
import el from "./el";
import en, { type Dictionary } from "./en";

export const dictionaries: Record<Locale, Dictionary> = { el, en, de };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };
export * from "./config";
