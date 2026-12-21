"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Slide } from "@/lib/types";
import HeroText from "@/components/HeroText";
import { dictionaries, fill, type Locale } from "@/lib/i18n";

const SECONDS_PER_SLIDE = 6;

// The device's "reduce motion" setting, kept up to date if the visitor changes it.
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION).matches;
}

// The photos fade into each other by themselves. Arrows and dots let the
// visitor choose; hovering or focusing pauses the movement. Visitors who
// asked their device for less motion get no automatic movement.
export default function HeroSlideshow({ slides, locale }: { slides: Slide[]; locale: Locale }) {
  const t = dictionaries[locale].hero;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused || reducedMotion) return;
    // Restarts whenever the slide changes, so a click gives the full time too.
    const timer = window.setTimeout(() => setCurrent((i) => (i + 1) % count), SECONDS_PER_SLIDE * 1000);
    return () => window.clearTimeout(timer);
  }, [current, count, paused, reducedMotion]);

  const go = (index: number) => setCurrent((index + count) % count);
  // "% count" keeps the index valid if the list of slides gets shorter.
  const active = current % count;
  const slide = slides[active];

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t.carouselLabel}
      className="relative flex h-[70vh] min-h-[420px] max-h-[760px] items-center overflow-hidden bg-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <img
          key={s.id}
          src={s.url}
          alt={s.caption ?? ""}
          aria-hidden={i !== active}
          loading={i === 0 ? "eager" : "lazy"}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            i === active ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
      {/* Darker on the left and bottom, so the white text stays readable on any photo. */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent" />

      <HeroText t={t} />

      {(slide.caption || slide.asset_id !== null) && (
        <div className="absolute bottom-6 left-0 right-0 mx-auto flex max-w-7xl flex-wrap items-center gap-4 pr-32 pl-4 text-white sm:pl-16" aria-live="polite">
          {slide.caption && <p className="text-lg font-medium drop-shadow">{slide.caption}</p>}
          {slide.asset_id !== null && (
            <Link
              href={`/${locale}/assets/${slide.asset_id}`}
              className="rounded-full border border-white/70 px-4 py-1.5 text-sm font-semibold backdrop-blur-sm transition hover:bg-white hover:text-ink"
            >
              {t.viewProperty}
            </Link>
          )}
        </div>
      )}

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(active - 1)}
            aria-label={t.previous}
            className="absolute top-1/2 left-3 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-2xl text-white transition hover:bg-black/60 sm:flex"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(active + 1)}
            aria-label={t.next}
            className="absolute top-1/2 right-3 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-2xl text-white transition hover:bg-black/60 sm:flex"
          >
            ›
          </button>
          <div className="absolute right-4 bottom-7 flex gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-label={fill(t.showPhoto, { i: i + 1, n: count })}
                aria-current={i === active}
                className={`h-2.5 rounded-full transition-all ${i === active ? "w-7 bg-copper" : "w-2.5 bg-white/60 hover:bg-white"}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
