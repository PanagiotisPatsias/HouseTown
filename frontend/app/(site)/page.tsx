import { Suspense } from "react";
import Link from "next/link";
import HomeHero from "@/components/HomeHero";
import PropertyCard from "@/components/PropertyCard";
import PropertyFilters from "@/components/PropertyFilters";
import { getAssetList } from "@/lib/api";
import { applyFilters, parseFilters } from "@/lib/filters";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function FilteredAssetList({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const assets = applyFilters(await getAssetList(), filters);

  return (
    <div className="space-y-6">
      {/* key: when the URL changes (e.g. "Clear filters"), rebuild the form
          so its fields show the new values instead of what was typed. */}
      <PropertyFilters key={JSON.stringify(filters)} filters={filters} />

      <p className="text-sm text-gray-500">
        {assets.length === 1 ? "1 property" : `${assets.length} properties`}
      </p>

      {assets.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-gray-500">
          <p>No properties match these filters.</p>
          <Link href="/#properties" className="mt-2 inline-block text-copper-dark underline">
            Show all properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <PropertyCard key={asset.id} asset={asset} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function HomePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main>
      <HomeHero />
      <section id="properties" className="mx-auto max-w-7xl scroll-mt-24 space-y-6 px-4 py-12">
        <h2 className="text-3xl font-bold">Our properties</h2>
        <Suspense fallback={<p className="text-gray-500">Loading properties...</p>}>
          <FilteredAssetList searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
