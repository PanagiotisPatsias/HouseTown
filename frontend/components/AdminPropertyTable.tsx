"use client";

import Link from "next/link";
import PropertyFilters, { useFilters } from "@/components/PropertyFilters";
import { applyFilters, DEFAULT_FILTERS, type Filters } from "@/lib/filters";
import { formatPrice, listingLabel } from "@/lib/format";
import type { Asset } from "@/lib/types";
import { typeBadge, ui } from "@/lib/ui";

const th =
  "px-4 py-3 text-left text-xs font-semibold tracking-wide text-gray-500 uppercase";
const td = "px-4 py-3 align-middle";

// The admin list: same instant filters as the home page, shown as a table.
export default function AdminPropertyTable({
  assets,
  initialFilters,
}: {
  assets: Asset[];
  initialFilters: Filters;
}) {
  const [filters, setFilters] = useFilters(initialFilters, "/admin");
  const shown = applyFilters(assets, filters);

  return (
    <div className="space-y-6">
      <PropertyFilters
        filters={filters}
        onChange={setFilters}
        locale="el"
        className="bg-white ring-1 ring-black/5"
      />

      {/* min-h: the page keeps its height when few properties match, so it doesn't jump up. */}
      <div className="min-h-[60vh] space-y-6">
        <p className="text-sm text-gray-500" aria-live="polite">
          Εμφάνιση {shown.length} από {assets.length}
        </p>

        {shown.length === 0 ? (
          <div className={`${ui.card} text-center text-gray-500`}>
            {assets.length === 0 ? (
              <>
                <p>Δεν υπάρχουν ακίνητα ακόμα.</p>
                <Link href="/admin/new" className={`${ui.primary} mt-3`}>
                  + Προσθήκη του πρώτου ακινήτου
                </Link>
              </>
            ) : (
              <p>
                Κανένα ακίνητο δεν ταιριάζει με αυτά τα φίλτρα.{" "}
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="text-copper-dark underline"
                >
                  Εμφάνιση όλων
                </button>
              </p>
            )}
          </div>
        ) : (
          <div className="relative overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-black/5">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className={th}>Ακίνητο</th>
                  <th className={th}>Τύπος</th>
                  <th className={th}>Τιμή</th>
                  <th className={th}>Εμβαδόν</th>
                  <th className={th}>Πολυμέσα</th>
                  <th className={th}>
                    <span className="sr-only">Ενέργειες</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {shown.map((asset) => (
                  <tr key={asset.id} className="transition hover:bg-gray-50">
                    <td className={td}>
                      <Link
                        href={`/admin/${asset.id}`}
                        className="flex items-center gap-3"
                      >
                        {asset.images[0] ? (
                          <img
                            src={asset.images[0].url}
                            alt=""
                            className="h-12 w-16 shrink-0 rounded-md object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md bg-gray-100 text-[10px] text-gray-400">
                            Χωρίς φωτό
                          </div>
                        )}
                        <span>
                          <span className="block font-medium">
                            {asset.location ?? "Χωρίς τοποθεσία"}
                          </span>
                          <span className="text-xs text-gray-400">
                            #{asset.id}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className={td}>
                      <span className={typeBadge(asset.listing_type)}>
                        {listingLabel(asset, "el")}
                      </span>
                    </td>
                    <td className={`${td} font-medium whitespace-nowrap`}>
                      {formatPrice(asset, "el")}
                    </td>
                    <td className={`${td} whitespace-nowrap`}>
                      {asset.m_square !== null ? `${asset.m_square} m²` : "–"}
                    </td>
                    <td className={`${td} whitespace-nowrap text-gray-500`}>
                      {asset.images.length} φωτογραφίες · {asset.videos.length}{" "}
                      βίντεο
                    </td>
                    <td className={`${td} text-right whitespace-nowrap`}>
                      <Link
                        href={`/assets/${asset.id}`}
                        target="_blank"
                        className="mr-3 text-gray-500 hover:text-ink"
                      >
                        Προβολή ↗
                      </Link>
                      <Link
                        href={`/admin/${asset.id}`}
                        className={ui.secondary}
                      >
                        Επεξεργασία
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
