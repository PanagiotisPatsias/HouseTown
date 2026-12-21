import type { Asset } from "@/lib/types";
import { dictionaries, INTL_LOCALE, type Locale } from "@/lib/i18n";

// "€120,000" (en), "120.000 €" (el, de), with "/ month" for rentals.
export function formatPrice(asset: Pick<Asset, "price" | "listing_type">, locale: Locale = "en"): string {
  const t = dictionaries[locale].listing;
  if (asset.price === null) return t.priceOnRequest;
  const amount = new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(asset.price);
  return asset.listing_type === "rent" ? `${amount} ${t.perMonth}` : amount;
}

export function listingLabel(asset: Pick<Asset, "listing_type">, locale: Locale = "en"): string {
  const t = dictionaries[locale].listing;
  return asset.listing_type === "rent" ? t.rent : t.sale;
}
