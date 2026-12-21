import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { mono, sans } from "@/lib/fonts";
import { LOCALES } from "@/lib/i18n";
import { getLocale, getT } from "@/lib/i18n/server";

// One version of the public site per language: /el, /en, /de.
// (Required with Cache Components: every value the [lang] segment can have.)
export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t.meta.title,
    description: t.meta.description,
    // Tells search engines that the same page exists in the other languages.
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])) },
  };
}

// Root layout of the public site: header and footer around every page.
// The admin and login pages have their own root layout in app/(admin).
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
