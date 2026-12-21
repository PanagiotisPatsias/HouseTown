import { Suspense } from "react";
import Link from "next/link";
import { getAssetDetails } from "@/lib/api";
import PropertyGallery from "@/components/PropertyGallery";
import { formatPrice, listingLabel } from "@/lib/format";
import { fill } from "@/lib/i18n";
import { getLocale, getT } from "@/lib/i18n/server";
import { SITE } from "@/lib/site";

async function AssetDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [asset, locale, t] = await Promise.all([getAssetDetails(id), getLocale(), getT()]);
  const title = asset.location ?? t.property.fallbackTitle;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
              asset.listing_type === "rent" ? "bg-ink text-white" : "bg-copper text-ink"
            }`}
          >
            {listingLabel(asset, locale)}
          </span>
          <h1 className="text-3xl font-bold capitalize sm:text-4xl">{title}</h1>
        </div>
        <p className="text-3xl font-bold text-copper-dark">{formatPrice(asset, locale)}</p>
      </div>

      <PropertyGallery images={asset.images} title={title} locale={locale} />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              { label: t.property.type, value: listingLabel(asset, locale), capitalize: false },
              { label: t.property.size, value: asset.m_square !== null ? `${asset.m_square} m²` : "–", capitalize: false },
              { label: t.property.location, value: title, capitalize: true },
            ].map((fact) => (
              <div key={fact.label} className="rounded-xl bg-sand p-4">
                <dt className="text-xs font-semibold tracking-wide text-gray-500 uppercase">{fact.label}</dt>
                <dd className={`mt-1 font-semibold ${fact.capitalize ? "capitalize" : ""}`}>{fact.value}</dd>
              </div>
            ))}
          </dl>

          {asset.description && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold">{t.property.description}</h2>
              {/* whitespace-pre-line keeps the realtor's line breaks. */}
              <p className="leading-relaxed whitespace-pre-line text-gray-700">{asset.description}</p>
            </section>
          )}

          {asset.videos.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold">{t.property.videos}</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {asset.videos.map((video) => (
                  <video key={video.id} src={video.url} controls preload="metadata" className="w-full rounded-xl bg-black" />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="h-fit space-y-4 rounded-xl bg-ink p-6 text-white lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">{t.property.contactTitle}</h2>
          <p className="text-sm text-gray-300">{fill(t.property.contactText, { id: asset.id })}</p>
          <a
            href={SITE.phoneHref}
            className="block rounded-lg bg-copper px-4 py-3 text-center font-semibold text-ink transition hover:bg-copper-dark hover:text-white"
          >
            {fill(t.property.call, { phone: SITE.phoneDisplay })}
          </a>
          <a
            href={`mailto:${SITE.email}?subject=${encodeURIComponent(fill(t.property.emailSubject, { id: asset.id, title }))}`}
            className="block rounded-lg border border-white/30 px-4 py-3 text-center font-semibold transition hover:bg-white/10"
          >
            {t.property.email}
          </a>
        </aside>
      </div>
    </div>
  );
}

export default async function AssetPage({ params }: { params: Promise<{ id: string }> }) {
  const [locale, t] = await Promise.all([getLocale(), getT()]);
  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <Link href={`/${locale}#properties`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-ink">
        ← {t.property.back}
      </Link>
      <Suspense fallback={<p className="text-gray-500">{t.property.loading}</p>}>
        <AssetDetails params={params} />
      </Suspense>
    </main>
  );
}
