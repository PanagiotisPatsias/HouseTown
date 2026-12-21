import { Suspense } from "react";
import HomeHero from "@/components/HomeHero";
import PropertyBrowser from "@/components/PropertyBrowser";
import { getAssetList } from "@/lib/api";
import { parseFilters } from "@/lib/filters";
import { getLocale, getT } from "@/lib/i18n/server";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function FilteredAssetList({ searchParams }: { searchParams: SearchParams }) {
  const filters = parseFilters(await searchParams);
  const [assets, locale] = await Promise.all([getAssetList(), getLocale()]);
  // key: the header links ("For sale", "For rent") open this page with new
  // filters in the URL; a new key starts the list fresh with those filters.
  return <PropertyBrowser key={JSON.stringify(filters)} assets={assets} initialFilters={filters} locale={locale} />;
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  return (
    <main>
      <HomeHero />
      <section id="properties" className="mx-auto max-w-7xl scroll-mt-24 space-y-6 px-4 py-12">
        <h2 className="text-3xl font-bold">{t.home.heading}</h2>
        <Suspense fallback={<p className="text-gray-500">{t.home.loading}</p>}>
          <FilteredAssetList searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
