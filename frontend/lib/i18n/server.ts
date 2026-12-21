// Server-only: the language of the current page, read from the URL (/el/..., /en/...).
// next/root-params gives it to any Server Component without passing it down as props.
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { DEFAULT_LOCALE, hasLocale, type Locale } from "./config";
import { getDictionary } from "./index";

export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!hasLocale(value)) notFound();
  return value ?? DEFAULT_LOCALE;
}

export async function getT() {
  return getDictionary(await getLocale());
}
