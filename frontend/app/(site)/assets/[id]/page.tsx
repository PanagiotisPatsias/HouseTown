import { Suspense } from "react";
import {getAssetDetails} from "@/lib/api";

async function AssetDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const asset = await getAssetDetails(id)

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase">
          {asset.listing_type === "rent" ? "For rent" : "For sale"}
        </p>
        <h1 className="text-2xl font-bold">{asset.location ?? "Property"}</h1>
        <p>
          €{asset.price}
          {asset.listing_type === "rent" && " / month"} – {asset.m_square} m²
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

      {asset.videos.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {asset.videos.map((video) => (
            <video key={video.id} src={video.url} controls preload="metadata" className="w-full rounded" />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AssetPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Suspense fallback={<p>Loading...</p>}>
        <AssetDetails params={params} />
      </Suspense>
    </main>
  );
}
