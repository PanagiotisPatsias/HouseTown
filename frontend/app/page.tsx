import { Suspense } from "react";
import type { Asset } from "@/lib/types";
import PropertyCard from "@/components/PropertyCard";



async function AssetList() {
  const res = await fetch(`${process.env.API_URL}/assets`);
  const assets: Asset[] = await res.json();

  return (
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
