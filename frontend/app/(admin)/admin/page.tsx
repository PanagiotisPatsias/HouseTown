import RequireAdmin from "@/components/RequireAdmin";
import { Suspense } from "react";
import Link from "next/link";
import AdminPropertyTable from "@/components/AdminPropertyTable";
import { getAssetList } from "@/lib/api";
import { parseFilters } from "@/lib/filters";
import { ui } from "@/lib/ui";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function AssetList({ searchParams }: { searchParams: SearchParams }) {
  const filters = parseFilters(await searchParams);
  const all = await getAssetList();
  const rentCount = all.filter((a) => a.listing_type === "rent").length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Όλα τα ακίνητα", value: all.length },
          { label: "Πώληση", value: all.length - rentCount },
          { label: "Ενοικίαση", value: rentCount },
        ].map((stat) => (
          <div key={stat.label} className={ui.card}>
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="text-3xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <AdminPropertyTable key={JSON.stringify(filters)} assets={all} initialFilters={filters} />
    </div>
  );
}

export default function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className={ui.page}>
      <RequireAdmin>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Ακίνητα</h1>
          <Link href="/admin/new" className={ui.primary}>
            + Νέο ακίνητο
          </Link>
        </div>
        <Suspense fallback={<p className="text-gray-500">Φόρτωση ακινήτων...</p>}>
          <AssetList searchParams={searchParams} />
        </Suspense>
      </RequireAdmin>
    </main>
  );
}
