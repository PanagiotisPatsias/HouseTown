import Link from "next/link";
import { SITE } from "@/lib/site";

const NAV = [
  { href: "/#properties", label: "Properties" },
  { href: "/?type=sale#properties", label: "For sale" },
  { href: "/?type=rent#properties", label: "For rent" },
  { href: "#contact", label: "Contact" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-ink text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2">
        <Link href="/" aria-label={`${SITE.name} – home`} className="shrink-0">
          {/* The logo already has the same dark background as the header. */}
          <img src="/logo.png" alt={SITE.name} width={193} height={120} className="h-14 w-auto" />
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium tracking-wide md:flex">
          {NAV.map((item) => (
            <Link key={item.label} href={item.href} className="transition hover:text-copper">
              {item.label}
            </Link>
          ))}
        </nav>

        <a
          href={SITE.phoneHref}
          className="rounded-full border border-copper px-4 py-2 text-sm font-semibold text-copper transition hover:bg-copper hover:text-ink"
        >
          {SITE.phoneDisplay}
        </a>
      </div>
    </header>
  );
}
