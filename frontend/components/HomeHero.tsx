import { Suspense } from "react";
import HeroSlideshow from "@/components/HeroSlideshow";
import HeroText from "@/components/HeroText";
import { getSlides } from "@/lib/api";
import { getLocale, getT } from "@/lib/i18n/server";

// Shown while the slides load, and when the realtor hasn't added any.
async function PlainBanner() {
  const t = await getT();
  return (
    <section className="relative flex h-[70vh] min-h-[420px] max-h-[760px] items-center bg-ink">
      <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink-soft to-copper-dark/60" />
      <HeroText t={t.hero} />
    </section>
  );
}

async function SlidesOrBanner() {
  const [slides, locale] = await Promise.all([getSlides(), getLocale()]);
  return slides.length > 0 ? <HeroSlideshow slides={slides} locale={locale} /> : <PlainBanner />;
}

export default function HomeHero() {
  return (
    <Suspense fallback={<PlainBanner />}>
      <SlidesOrBanner />
    </Suspense>
  );
}
