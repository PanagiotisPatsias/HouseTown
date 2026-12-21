import type { Asset } from "@/lib/types";
import Link from "next/link";
import { formatPrice, listingLabel } from "@/lib/format";
import { dictionaries, fill, type Locale } from "@/lib/i18n";

export default function PropertyCard({ asset, locale }: { asset: Asset; locale: Locale }) {
  const t = dictionaries[locale].card;
  const cover = asset.images[0];

  return (
    <Link
      href={`/${locale}/assets/${asset.id}`}
      className="group block overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        {cover ? (
          <img
            src={cover.url}
            alt={asset.location ?? dictionaries[locale].property.fallbackTitle}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">{t.noPhoto}</div>
        )}
        <span
          className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
            asset.listing_type === "rent" ? "bg-ink text-white" : "bg-copper text-ink"
          }`}
        >
          {listingLabel(asset, locale)}
        </span>
        {asset.images.length > 1 && (
          <span className="absolute right-3 bottom-3 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
            {fill(t.photos, { n: asset.images.length })}
          </span>
        )}
      </div>

      <div className="space-y-1 p-4">
        <p className="text-xl font-bold text-copper-dark">{formatPrice(asset, locale)}</p>
        <h3 className="truncate font-semibold capitalize">{asset.location ?? dictionaries[locale].property.fallbackTitle}</h3>
        <p className="text-sm text-gray-500">{asset.m_square !== null ? `${asset.m_square} m²` : "\u00a0"}</p>
      </div>
    </Link>
  );
}
