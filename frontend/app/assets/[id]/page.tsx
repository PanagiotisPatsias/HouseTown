import { Suspense } from "react";
import type { Asset } from "@/lib/types";
import { notFound } from "next/navigation";

async function AssetDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${process.env.API_URL}/assets/${id}`);

  if (res.status === 404) {
    notFound();
  }
  if (!res.ok) {
    throw new Error(`Failed to load asset ${id}: ${res.status}`);
  }

  const asset: Asset = await res.json();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{asset.location ?? "Property"}</h1>
        <p>
          €{asset.price} – {asset.m_square} m²
        </p>
        {asset.description && <p>{asset.description}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {asset.images.map((image) => (
          <img
            key={image.id}
            src={image.url}
            alt={asset.location ?? "Property photo"}
            className="h-64 w-full rounded object-cover"
          />
        ))}
      </div>
    </div>
  );
}

export default function AssetPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="p-4">
      <Suspense fallback={<p>Loading...</p>}>
        <AssetDetails params={params} />
      </Suspense>
    </main>
  );
}
