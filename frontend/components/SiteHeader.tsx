import Link from "next/link";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { getLocale, getT } from "@/lib/i18n/server";
import { SITE } from "@/lib/site";

export default async function SiteHeader() {
  const locale = await getLocale();
  const t = await getT();
  const nav = [
    { href: `/${locale}#properties`, label: t.nav.properties },
    { href: `/${locale}?type=sale#properties`, label: t.nav.forSale },
    { href: `/${locale}?type=rent#properties`, label: t.nav.forRent },
    { href: "#contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-30 bg-ink text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2">
        <Link href={`/${locale}`} aria-label={`${SITE.name} – ${t.nav.home}`} className="shrink-0">
          {/* The logo already has the same dark background as the header. */}
          <img src="/logo.png" alt={SITE.name} width={193} height={120} className="h-14 w-auto" />
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium tracking-wide lg:flex">
          {nav.map((item) => (
            <Link key={item.label} href={item.href} className="transition hover:text-copper">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher current={locale} label={t.nav.language} />
          <a
            href={SITE.phoneHref}
            aria-label={SITE.phoneDisplay}
            className="rounded-full border border-copper px-4 py-2 text-sm font-semibold whitespace-nowrap text-copper transition hover:bg-copper hover:text-ink"
          >
            {/* On small phones only the icon fits next to the language switcher. */}
            <span className="sm:hidden">☎</span>
            <span className="hidden sm:inline">{SITE.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
