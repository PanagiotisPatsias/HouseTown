import type { Asset } from "@/lib/types";
import Link from "next/link";

export default function PropertyCard({ asset }: { asset: Asset }) {
  return (
    <Link href={`/assets/${asset.id}`}>
      <div className="space-y-2 rounded-lg border p-4">
        {asset.images.length > 0 ? (
          <img
            src={asset.images[0].url}
            alt={asset.location ?? "Property photo"}
            className="h-48 w-full rounded object-cover"
          />
        ) : (
          <div className="h-48 w-full rounded bg-gray-200" />
        )}
        <p className="text-sm font-semibold uppercase">
          {asset.listing_type === "rent" ? "For rent" : "For sale"}
        </p>
        <h2 className="text-lg font-semibold">{asset.location ?? "Property"}</h2>
        <p>
          €{asset.price}
          {asset.listing_type === "rent" && " / month"} – {asset.m_square} m²
        </p>
      </div>
    </Link>
  );
}
