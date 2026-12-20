import type { Asset, ListingType } from "@/lib/types";

export type SortOption = "newest" | "price_asc" | "price_desc" | "size_desc";

export type Filters = {
  type: ListingType | null;
  q: string;
  minPrice: number | null;
  maxPrice: number | null;
  minSize: number | null;
  sort: SortOption;
};

type RawParams = Record<string, string | string[] | undefined>;

const SORTS: SortOption[] = ["newest", "price_asc", "price_desc", "size_desc"];

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function positiveNumber(value: string): number | null {
  const n = Number(value);
  return value !== "" && Number.isFinite(n) && n >= 0 ? n : null;
}

// Turns the URL (?type=rent&minPrice=500...) into checked filter values.
// Anything invalid is ignored instead of breaking the page.
export function parseFilters(params: RawParams): Filters {
  const type = first(params.type);
  const sort = first(params.sort) as SortOption;
  return {
    type: type === "sale" || type === "rent" ? type : null,
    q: first(params.q),
    minPrice: positiveNumber(first(params.minPrice)),
    maxPrice: positiveNumber(first(params.maxPrice)),
    minSize: positiveNumber(first(params.minSize)),
    sort: SORTS.includes(sort) ? sort : "newest",
  };
}

export function applyFilters(assets: Asset[], f: Filters): Asset[] {
  const q = f.q.toLowerCase();
  const result = assets.filter(
    (a) =>
      (f.type === null || a.listing_type === f.type) &&
      (q === "" || (a.location ?? "").toLowerCase().includes(q)) &&
      (f.minPrice === null || (a.price !== null && a.price >= f.minPrice)) &&
      (f.maxPrice === null || (a.price !== null && a.price <= f.maxPrice)) &&
      (f.minSize === null || (a.m_square !== null && a.m_square >= f.minSize)),
  );

  // Properties without a price or size go last.
  const by = (key: "price" | "m_square", dir: 1 | -1) => (a: Asset, b: Asset) =>
    a[key] === null ? 1 : b[key] === null ? -1 : (a[key]! - b[key]!) * dir;

  switch (f.sort) {
    case "price_asc":
      return result.sort(by("price", 1));
    case "price_desc":
      return result.sort(by("price", -1));
    case "size_desc":
      return result.sort(by("m_square", -1));
    default:
      return result.sort((a, b) => b.id - a.id);
  }
}
