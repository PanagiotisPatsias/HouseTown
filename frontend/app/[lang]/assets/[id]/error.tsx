"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, dictionaries, hasLocale } from "@/lib/i18n";

export default function AssetError({ error, retry }: { error: unknown; retry: () => void }) {
  const { lang } = useParams<{ lang: string }>();
  const t = dictionaries[hasLocale(lang) ? lang : DEFAULT_LOCALE].error;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-7xl space-y-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <p className="text-gray-500">{t.propertyText}</p>
      <button
        onClick={() => retry()}
        className="rounded-lg bg-copper px-5 py-2 font-semibold text-ink transition hover:bg-copper-dark hover:text-white"
      >
        {t.retry}
      </button>
    </main>
  );
}
