"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import type { Image } from "@/lib/types";
import { dictionaries, fill, type Locale } from "@/lib/i18n";

// How many photos the page shows before "+N more" (1 big + 4 small).
const PREVIEW_COUNT = 5;

// Where each photo sits on a wide screen: the first is big (2×2 of a 4×2 grid),
// the small ones share the other half. On phones only the big one shows.
function tileClass(index: number, shown: number): string {
  if (shown === 1) return "aspect-[16/9] md:aspect-auto";
  if (index === 0) return "aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto";
  const small = "hidden md:block";
  if (shown === 2) return `${small} md:col-span-2 md:row-span-2`; // two halves
  if (shown === 3) return `${small} md:col-span-2`; // two wide ones, stacked
  if (shown === 4 && index === 1) return `${small} md:col-span-2`; // one wide on top, two below
  return small; // 5 or more: four small squares
}

// The photos on the property page. Clicking one opens it full screen
// (a <dialog>), where the visitor can go through all photos with the
// arrows, the keyboard (← → Esc) or by swiping on a phone.
export default function PropertyGallery({ images, title, locale }: { images: Image[]; title: string; locale: Locale }) {
  const t = dictionaries[locale].gallery;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null); // index of the photo shown, or null when closed
  const touchStartX = useRef<number | null>(null);
  const count = images.length;

  // showModal() puts the dialog above everything, keeps keyboard focus
  // inside it and closes it with Esc. While open, the page behind doesn't scroll.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open !== null && !dialog.open) dialog.showModal();
    if (open === null && dialog.open) dialog.close();
    document.documentElement.style.overflow = open !== null ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  if (count === 0) {
    return <div className="flex aspect-[16/9] items-center justify-center rounded-xl bg-sand text-gray-400">{t.noPhotos}</div>;
  }

  const show = (index: number) => setOpen((index + count) % count);

  function handleKeyDown(e: KeyboardEvent<HTMLDialogElement>) {
    if (open === null) return;
    if (e.key === "ArrowRight") show(open + 1);
    if (e.key === "ArrowLeft") show(open - 1);
  }

  function handleTouchEnd(e: TouchEvent) {
    if (open === null || touchStartX.current === null) return;
    const distance = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(distance) > 50) show(distance < 0 ? open + 1 : open - 1);
    touchStartX.current = null;
  }

  const preview = images.slice(0, PREVIEW_COUNT);
  const hidden = count - preview.length;

  return (
    <>
      <div className={`grid gap-2 md:h-[460px] ${count > 1 ? "md:grid-cols-4 md:grid-rows-2" : ""}`}>
        {preview.map((image, i) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={fill(t.open, { i: i + 1, n: count })}
            className={`group relative overflow-hidden rounded-xl bg-sand focus-visible:ring-4 focus-visible:ring-copper focus-visible:outline-none ${tileClass(i, preview.length)}`}
          >
            <img
              src={image.url}
              alt={fill(t.photoAlt, { title, i: i + 1 })}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            {/* On phones only the big photo shows, so it says how many there are. */}
            {i === 0 && count > 1 && (
              <span className="absolute right-3 bottom-3 rounded bg-black/60 px-2 py-0.5 text-xs text-white md:hidden">
                1 / {count}
              </span>
            )}
            {/* The last small photo tells how many more there are. */}
            {i === preview.length - 1 && hidden > 0 && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-lg font-semibold text-white">
                {fill(t.more, { n: hidden })}
              </span>
            )}
          </button>
        ))}
      </div>

      {count > 1 && (
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="mt-3 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
        >
          {fill(t.seeAll, { n: count })}
        </button>
      )}

      <dialog
        ref={dialogRef}
        aria-label={fill(t.dialogLabel, { title })}
        onClose={() => setOpen(null)}
        onKeyDown={handleKeyDown}
        onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
        onTouchEnd={handleTouchEnd}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-black p-0 text-white backdrop:bg-black"
      >
        {open !== null && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-gray-300" aria-live="polite">
                {open + 1} / {count}
              </span>
              <button
                type="button"
                onClick={() => setOpen(null)}
                aria-label={t.close}
                autoFocus
                className="flex h-10 w-10 items-center justify-center rounded-full text-2xl transition hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
              <img
                key={images[open].id}
                src={images[open].url}
                alt={fill(t.photoAlt, { title, i: open + 1 })}
                className="max-h-full max-w-full object-contain select-none"
              />
              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => show(open - 1)}
                    aria-label={t.previous}
                    className="absolute top-1/2 left-2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-3xl ring-1 ring-white/20 transition hover:bg-black/80"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => show(open + 1)}
                    aria-label={t.next}
                    className="absolute top-1/2 right-2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-3xl ring-1 ring-white/20 transition hover:bg-black/80"
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            {count > 1 && (
              <div className="flex justify-center gap-2 overflow-x-auto px-4 py-3">
                {images.map((image, i) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setOpen(i)}
                    aria-label={fill(t.show, { i: i + 1 })}
                    aria-current={i === open}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-md transition ${
                      i === open ? "ring-2 ring-copper" : "opacity-50 hover:opacity-100"
                    }`}
                  >
                    <img src={image.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
