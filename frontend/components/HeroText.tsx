import Link from "next/link";

import type { Dictionary } from "@/lib/i18n";

// The title and button, shared by the slideshow and the plain banner.
export default function HeroText({ t }: { t: Dictionary["hero"] }) {
  return (
    <div className="relative mx-auto w-full max-w-7xl space-y-5 px-4 pb-16 text-white sm:px-16">
      <p className="text-sm font-semibold tracking-[0.3em] text-copper uppercase">House Town Real Estate</p>
      <h1 className="max-w-2xl text-4xl leading-tight font-bold drop-shadow sm:text-5xl">{t.title}</h1>
      <p className="max-w-xl text-lg text-gray-200 drop-shadow">
        {t.subtitle}
      </p>
      <Link
        href="#properties"
        className="inline-block rounded-lg bg-copper px-6 py-3 font-semibold text-ink transition hover:bg-copper-dark hover:text-white"
      >
        {t.cta}
      </Link>
    </div>
  );
}
