import Link from "next/link";
import { getLocale, getT } from "@/lib/i18n/server";

export default async function AssetNotFound() {
  const [locale, t] = await Promise.all([getLocale(), getT()]);
  return (
    <main className="mx-auto max-w-7xl space-y-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">{t.notFound.title}</h1>
      <p className="text-gray-500">{t.notFound.text}</p>
      <Link href={`/${locale}#properties`} className="inline-block text-copper-dark underline">
        {t.notFound.back}
      </Link>
    </main>
  );
}
