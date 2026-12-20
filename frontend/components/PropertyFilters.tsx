import Form from "next/form";
import Link from "next/link";
import type { Filters } from "@/lib/filters";

const TYPES = [
  { value: "", label: "All" },
  { value: "sale", label: "For sale" },
  { value: "rent", label: "For rent" },
];

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-copper focus:ring-1 focus:ring-copper focus:outline-none";

// A normal GET form: the filters end up in the URL (?type=rent&maxPrice=800),
// so a filtered list can be bookmarked or shared. next/form keeps it a fast
// page change instead of a full reload.
export default function PropertyFilters({ filters }: { filters: Filters }) {
  return (
    <Form action="/" className="space-y-4 rounded-xl bg-sand p-4 shadow-sm">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Listing type">
        {TYPES.map((t) => (
          <label
            key={t.label}
            className="cursor-pointer rounded-full border border-ink/20 px-4 py-1.5 text-sm font-medium transition has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-copper"
          >
            <input
              type="radio"
              name="type"
              value={t.value}
              defaultChecked={(filters.type ?? "") === t.value}
              className="sr-only"
            />
            {t.label}
          </label>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <label className="col-span-2 space-y-1 text-xs font-medium text-gray-600 md:col-span-3 lg:col-span-2">
          Location
          <input name="q" type="search" defaultValue={filters.q} placeholder="e.g. Kalamaria" className={inputClass} />
        </label>
        <label className="space-y-1 text-xs font-medium text-gray-600">
          Min price (€)
          <input name="minPrice" type="number" min={0} defaultValue={filters.minPrice ?? ""} className={inputClass} />
        </label>
        <label className="space-y-1 text-xs font-medium text-gray-600">
          Max price (€)
          <input name="maxPrice" type="number" min={0} defaultValue={filters.maxPrice ?? ""} className={inputClass} />
        </label>
        <label className="space-y-1 text-xs font-medium text-gray-600">
          Min size (m²)
          <input name="minSize" type="number" min={0} defaultValue={filters.minSize ?? ""} className={inputClass} />
        </label>
        <label className="space-y-1 text-xs font-medium text-gray-600">
          Sort by
          <select name="sort" defaultValue={filters.sort} className={inputClass}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="size_desc">Size: largest</option>
          </select>
        </label>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          className="rounded-lg bg-copper px-6 py-2 text-sm font-semibold text-ink transition hover:bg-copper-dark hover:text-white"
        >
          Search
        </button>
        <Link href="/#properties" className="text-sm text-gray-600 underline-offset-2 hover:underline">
          Clear filters
        </Link>
      </div>
    </Form>
  );
}
