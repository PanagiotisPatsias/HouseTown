import type { Asset } from "@/lib/types";

const euro = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

// "€250,000", "€650 / month" or "Price on request".
export function formatPrice(asset: Pick<Asset, "price" | "listing_type">): string {
  if (asset.price === null) return "Price on request";
  const amount = euro.format(asset.price);
  return asset.listing_type === "rent" ? `${amount} / month` : amount;
}

export function listingLabel(asset: Pick<Asset, "listing_type">): string {
  return asset.listing_type === "rent" ? "For rent" : "For sale";
}
