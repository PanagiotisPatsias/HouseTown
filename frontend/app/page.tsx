import { Suspense } from "react";
import type { Asset } from "@/lib/types";
import PropertyCard from "@/components/PropertyCard";

async function AssetList() {
  const res = await fetch(`${process.env.API_URL}/assets`);

  if (!res.ok) {
    throw new Error(`Failed to load assets: ${res.status}`);
  }
  const assets: Asset[] = await res.json();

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
