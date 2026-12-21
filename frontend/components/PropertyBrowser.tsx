"use client";

import PropertyCard from "@/components/PropertyCard";
import PropertyFilters, { useFilters } from "@/components/PropertyFilters";
import { applyFilters, DEFAULT_FILTERS, type Filters } from "@/lib/filters";
import type { Asset } from "@/lib/types";
import { dictionaries, fill, type Locale } from "@/lib/i18n";

// The home page list: filters on top, cards below. The server sends all
// properties once; filtering happens here in the browser, instantly.
export default function PropertyBrowser({
  assets,
  initialFilters,
  locale,
}: {
  assets: Asset[];
  initialFilters: Filters;
  locale: Locale;
}) {
  const t = dictionaries[locale].home;
  const [filters, setFilters] = useFilters(initialFilters, `/${locale}`);
  const shown = applyFilters(assets, filters);

  return (
    <div className="space-y-6">
      <PropertyFilters
        filters={filters}
        onChange={setFilters}
        locale={locale}
      />

      {/* min-h: the page keeps its height when few properties match, so it doesn't jump up. */}
      <div className="min-h-[70vh] space-y-6">
        <p className="text-sm text-gray-500" aria-live="polite">
          {shown.length === 1
            ? t.countOne
            : fill(t.countOther, { n: shown.length })}
        </p>

        {shown.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center text-gray-500">
            <p>{t.noMatch}</p>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="mt-2 text-copper-dark underline"
            >
              {t.showAll}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((asset) => (
              <PropertyCard key={asset.id} asset={asset} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
