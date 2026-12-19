import { Suspense } from "react";
import PropertyCard from "@/components/PropertyCard";
import { getAssetList } from "@/lib/api";

async function AssetList() {
  const assets = await getAssetList();

  return assets.length === 0 ? (
    <p>No properties yet.</p>
  ) : (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {assets.map((asset) => (
        <PropertyCard key={asset.id} asset={asset} />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <main>
      <h1>Properties</h1>
      <Suspense fallback={<p>Loading properties...</p>}>
        <AssetList />
      </Suspense>
    </main>
  );
}
