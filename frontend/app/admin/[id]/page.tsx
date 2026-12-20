import RequireAdmin from "@/components/RequireAdmin";
import { Suspense } from "react";
import Link from "next/link";
import { getAssetDetails } from "@/lib/api";
import AssetForm from "@/components/AssetForm";
import ImageManager from "@/components/ImageManager";
import VideoManager from "@/components/VideoManager";
import DeleteAssetButton from "@/components/DeleteAssetButton";

async function AdminAssetDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const asset = await getAssetDetails(id);

  return (
    <div className="space-y-8">
      <div className="flex items-baseline gap-4">
        <h1 className="text-2xl font-bold">{asset.location ?? "Property"}</h1>
        <Link href={`/assets/${asset.id}`} className="underline">
          View public page
        </Link>
      </div>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Details</h2>
        <AssetForm asset={asset} />
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Photos</h2>
        <ImageManager assetId={asset.id} images={asset.images} />
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Videos</h2>
        <VideoManager assetId={asset.id} videos={asset.videos} />
      </section>

      <section className="space-y-2 border-t pt-6">
        <h2 className="text-xl font-semibold text-red-600">Danger zone</h2>
        <DeleteAssetButton assetId={asset.id} name={asset.location ?? `Property ${asset.id}`} />
      </section>
    </div>
  );
}

export default function AdminAssetPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="space-y-4 p-4">
      <RequireAdmin>
        <Link href="/admin" className="underline">
          ← All properties
        </Link>
        <Suspense fallback={<p>Loading...</p>}>
          <AdminAssetDetails params={params} />
        </Suspense>
      </RequireAdmin>
    </main>
  );
}
