import Link from "next/link";
import { getLocale, getT } from "@/lib/i18n/server";
import { SITE } from "@/lib/site";

export default async function SiteFooter() {
  const locale = await getLocale();
  const t = await getT();

  return (
    <footer id="contact" className="mt-16 bg-ink text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-3">
          <img src="/logo.png" alt={SITE.name} width={193} height={120} className="h-20 w-auto" />
          <p className="max-w-xs text-sm">{t.footer.tagline}</p>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold tracking-widest text-copper uppercase">{t.footer.contact}</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <span className="text-gray-400">{t.footer.phone}: </span>
              <a href={SITE.phoneHref} className="hover:text-copper">{SITE.phoneDisplay}</a>
            </li>
            <li>
              <span className="text-gray-400">{t.footer.email}: </span>
              <a href={`mailto:${SITE.email}`} className="hover:text-copper">{SITE.email}</a>
            </li>
            <li>
              <span className="text-gray-400">{t.footer.office}: </span>
              <a href={SITE.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-copper">
                {SITE.address}
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold tracking-widest text-copper uppercase">{t.footer.properties}</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href={`/${locale}?type=sale#properties`} className="hover:text-copper">{t.listing.sale}</Link></li>
            <li><Link href={`/${locale}?type=rent#properties`} className="hover:text-copper">{t.listing.rent}</Link></li>
            <li><Link href={`/${locale}#properties`} className="hover:text-copper">{t.footer.allProperties}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-soft py-4 text-center text-xs text-gray-500">
        © {SITE.name}
      </div>
    </footer>
  );
}
