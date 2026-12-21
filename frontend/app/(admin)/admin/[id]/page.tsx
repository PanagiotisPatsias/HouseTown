import RequireAdmin from "@/components/RequireAdmin";
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { getAssetDetails } from "@/lib/api";
import AssetForm from "@/components/AssetForm";
import ImageManager from "@/components/ImageManager";
import VideoManager from "@/components/VideoManager";
import DeleteAssetButton from "@/components/DeleteAssetButton";
import { formatPrice, listingLabel } from "@/lib/format";
import { typeBadge, ui } from "@/lib/ui";

function Card({ title, hint, children, danger }: { title: string; hint?: string; children: ReactNode; danger?: boolean }) {
  return (
    <section className={`${ui.card} space-y-4 ${danger ? "ring-red-200" : ""}`}>
      <div>
        <h2 className={`${ui.cardTitle} ${danger ? "text-red-700" : ""}`}>{title}</h2>
        {hint && <p className={ui.cardHint}>{hint}</p>}
      </div>
      {children}
    </section>
  );
}

async function AdminAssetDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const asset = await getAssetDetails(id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className={typeBadge(asset.listing_type)}>{listingLabel(asset, "el")}</span>
            <span className="text-sm text-gray-400">#{asset.id}</span>
          </div>
          <h1 className="text-2xl font-bold">{asset.location ?? "Ακίνητο"}</h1>
          <p className="text-gray-600">
            {formatPrice(asset, "el")}
            {asset.m_square !== null && ` · ${asset.m_square} m²`}
          </p>
        </div>
        <Link href={`/assets/${asset.id}`} target="_blank" className={ui.secondary}>
          Προβολή δημόσιας σελίδας ↗
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <Card title="Στοιχεία">
            <AssetForm asset={asset} />
          </Card>
        </div>
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Card title={`Φωτογραφίες (${asset.images.length})`} hint="Η πρώτη φωτογραφία είναι το εξώφυλλο στην κάρτα του ακινήτου.">
            <ImageManager assetId={asset.id} images={asset.images} />
          </Card>
          <Card title={`Βίντεο (${asset.videos.length})`}>
            <VideoManager assetId={asset.id} videos={asset.videos} />
          </Card>
        </div>
      </div>

      <Card title="Επικίνδυνη ζώνη" hint="Η διαγραφή αφαιρεί το ακίνητο μαζί με όλες τις φωτογραφίες και τα βίντεό του." danger>
        <DeleteAssetButton assetId={asset.id} name={asset.location ?? `Ακίνητο ${asset.id}`} />
      </Card>
    </div>
  );
}

export default function AdminAssetPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className={ui.page}>
      <RequireAdmin>
        <Link href="/admin" className={ui.backLink}>
          ← Όλα τα ακίνητα
        </Link>
        <Suspense fallback={<p className="text-gray-500">Φόρτωση...</p>}>
          <AdminAssetDetails params={params} />
        </Suspense>
      </RequireAdmin>
    </main>
  );
}
