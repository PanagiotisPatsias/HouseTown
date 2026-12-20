import RequireAdmin from "@/components/RequireAdmin";
import { Suspense } from "react";
import Link from "next/link";
import { getAssetList } from "@/lib/api";

const cellClass = "border p-2 text-left";

async function AssetList() {
  const assets = await getAssetList();

  return assets.length === 0 ? (
    <p>No properties yet.</p>
  ) : (
    <table className="border-collapse">
      <thead>
        <tr>
          <th className={cellClass}>Type</th>
          <th className={cellClass}>Location</th>
          <th className={cellClass}>Price (€)</th>
          <th className={cellClass}>m²</th>
          <th className={cellClass}></th>
        </tr>
      </thead>
      <tbody>
        {assets.map((asset) => (
          <tr key={asset.id}>
            <td className={cellClass}>{asset.listing_type === "rent" ? "Rent" : "Sale"}</td>
            <td className={cellClass}>{asset.location}</td>
            <td className={cellClass}>
              {asset.price}
              {asset.price !== null && asset.listing_type === "rent" && " / month"}
            </td>
            <td className={cellClass}>{asset.m_square}</td>
            <td className={cellClass}>
              <Link href={`/admin/${asset.id}`} className="underline">
                Edit
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function AdminPage() {
  return (
    <main className="space-y-4 p-4">
      <RequireAdmin>
        <h1 className="text-2xl font-bold">Admin – Properties</h1>
        <Link href="/admin/new" className="inline-block rounded border px-4 py-2">
          + New property
        </Link>
        <Suspense fallback={<p>Loading properties...</p>}>
          <AssetList />
        </Suspense>
      </RequireAdmin>
    </main>
  );
}
