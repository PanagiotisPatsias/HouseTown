"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_FILTERS,
  filtersToQuery,
  type Filters,
  type SortOption,
} from "@/lib/filters";
import type { ListingType } from "@/lib/types";
import { dictionaries, type Locale } from "@/lib/i18n";

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-copper focus:ring-1 focus:ring-copper focus:outline-none";

function toNumberOrNull(value: string): number | null {
  const n = Number(value);
  return value.trim() !== "" && Number.isFinite(n) && n >= 0 ? n : null;
}

// Keeps the filters in the browser and mirrors them in the URL.
// history.replaceState changes the address bar without loading a page, so
// nothing reloads and the page doesn't jump to the top, but a filtered list
// can still be bookmarked or shared. "replace" (not "push") keeps the Back
// button from stepping through every letter typed.
export function useFilters(initial: Filters, path: string) {
  const [filters, setFilters] = useState(initial);

  useEffect(() => {
    window.history.replaceState(
      null,
      "",
      `${path}${filtersToQuery(filters)}${window.location.hash}`,
    );
  }, [filters, path]);

  return [filters, setFilters] as const;
}

// The filter controls. Every click or keystroke calls onChange right away.
export default function PropertyFilters({
  filters,
  onChange,
  locale,
  className = "bg-sand",
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  locale: Locale;
  className?: string;
}) {
  const t = dictionaries[locale].filters;
  const types: { value: ListingType | null; label: string }[] = [
    { value: null, label: t.all },
    { value: "sale", label: dictionaries[locale].listing.sale },
    { value: "rent", label: dictionaries[locale].listing.rent },
  ];
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const isDefault = filtersToQuery(filters) === "";

  return (
    <div className={`space-y-4 rounded-xl p-4 shadow-sm ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-wrap gap-2"
          role="radiogroup"
          aria-label={t.typeLabel}
        >
          {types.map((type) => (
            <label
              key={type.label}
              className="relative cursor-pointer rounded-full border border-ink/20 px-4 py-1.5 text-sm font-medium transition has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-copper"
            >
              <input
                type="radio"
                name="type"
                checked={filters.type === type.value}
                onChange={() => set({ type: type.value })}
                className="sr-only"
              />
              {type.label}
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onChange(DEFAULT_FILTERS)}
          disabled={isDefault}
          className="text-sm text-gray-600 underline-offset-2 hover:underline disabled:invisible"
        >
          {t.clear}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <label className="col-span-2 space-y-1 text-xs font-medium text-gray-600 md:col-span-3 lg:col-span-2">
          {t.location}
          <input
            type="search"
            value={filters.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder={t.locationPlaceholder}
            className={inputClass}
          />
        </label>
        <NumberFilter
          label={t.minPrice}
          value={filters.minPrice}
          onChange={(minPrice) => set({ minPrice })}
        />
        <NumberFilter
          label={t.maxPrice}
          value={filters.maxPrice}
          onChange={(maxPrice) => set({ maxPrice })}
        />
        <NumberFilter
          label={t.minSize}
          value={filters.minSize}
          onChange={(minSize) => set({ minSize })}
        />
        <label className="space-y-1 text-xs font-medium text-gray-600">
          {t.sortBy}
          <select
            value={filters.sort}
            onChange={(e) => set({ sort: e.target.value as SortOption })}
            className={inputClass}
          >
            <option value="newest">{t.sortNewest}</option>
            <option value="price_asc">{t.sortPriceAsc}</option>
            <option value="price_desc">{t.sortPriceDesc}</option>
            <option value="size_desc">{t.sortSizeDesc}</option>
          </select>
        </label>
      </div>
    </div>
  );
}

// A number box: an empty box means "no limit" (null).
function NumberFilter({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <label className="space-y-1 text-xs font-medium text-gray-600">
      {label}
      <input
        type="number"
        min={0}
        inputMode="numeric"
        value={value ?? ""}
        onChange={(e) => onChange(toNumberOrNull(e.target.value))}
        className={inputClass}
      />
    </label>
  );
}
