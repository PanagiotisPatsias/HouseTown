import { Suspense } from "react";
import Link from "next/link";
import RequireAdmin from "@/components/RequireAdmin";
import SlideManager from "@/components/SlideManager";
import { getAssetList, getSlides } from "@/lib/api";
import { ui } from "@/lib/ui";

async function Slideshow() {
  // Properties are only needed for the "Link to property" list.
  const [slides, assets] = await Promise.all([getSlides(), getAssetList()]);
  const properties = assets.map(({ id, location, listing_type }) => ({ id, location, listing_type }));
  return <SlideManager slides={slides} properties={properties} />;
}

export default function AdminSlideshowPage() {
  return (
    <main className={ui.page}>
      <RequireAdmin>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Slideshow αρχικής σελίδας</h1>
          <p className="text-sm text-gray-500">
          Αυτές οι φωτογραφίες αλλάζουν αυτόματα στην κορυφή της{" "}
          <Link href="/" className="underline">
            αρχικής σελίδας
          </Link>
          , με αυτή τη σειρά.
          </p>
        </div>
        <Suspense fallback={<p className="text-gray-500">Φόρτωση φωτογραφιών...</p>}>
          <Slideshow />
        </Suspense>
      </RequireAdmin>
    </main>
  );
}
