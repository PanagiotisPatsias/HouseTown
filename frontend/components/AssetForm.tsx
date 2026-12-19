"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Asset, ListingType } from "@/lib/types";

// An empty input means "not filled in", which the backend stores as null.
function toNumberOrNull(value: string): number | null {
  return value.trim() === "" ? null : Number(value);
}

function toTextOrNull(value: string): string | null {
  return value.trim() === "" ? null : value.trim();
}

// Inputs hold text, so a stored number (or null) is shown as a string.
function toInputValue(value: string | number | null): string {
  return value === null ? "" : String(value);
}

const inputClass = "mt-1 block w-full rounded border p-2";

// Without an asset the form creates a new property (POST);
// with an asset it edits that property (PATCH).
export default function AssetForm({ asset }: { asset?: Asset }) {
  const router = useRouter();
  const isEdit = asset !== undefined;

  const [listingType, setListingType] = useState<ListingType>(asset?.listing_type ?? "sale");
  const [location, setLocation] = useState(toInputValue(asset?.location ?? null));
  const [price, setPrice] = useState(toInputValue(asset?.price ?? null));
  const [mSquare, setMSquare] = useState(toInputValue(asset?.m_square ?? null));
  const [description, setDescription] = useState(toInputValue(asset?.description ?? null));

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    const url = isEdit
      ? `${process.env.NEXT_PUBLIC_API_URL}/assets/${asset.id}`
      : `${process.env.NEXT_PUBLIC_API_URL}/assets`;

    try {
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listing_type: listingType,
          location: toTextOrNull(location),
          price: toNumberOrNull(price),
          m_square: toNumberOrNull(mSquare),
          description: toTextOrNull(description),
        }),
      });

      if (!res.ok) {
        setError(
          res.status === 422
            ? "Some fields are not valid. Please check them."
            : `Could not save the property (error ${res.status}).`,
        );
        return;
      }

      if (isEdit) {
        // Stay on the page and reload its server data (e.g. the title).
        setSaved(true);
        router.refresh();
      } else {
        const created: Asset = await res.json();
        router.push(`/admin/${created.id}`);
      }
    } catch {
      // fetch itself failed: the backend is down or unreachable.
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <fieldset>
        <legend className="font-semibold">Listing type</legend>
        <div className="mt-1 flex gap-6">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="listing_type"
              value="sale"
              checked={listingType === "sale"}
              onChange={() => setListingType("sale")}
            />
            For sale
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="listing_type"
              value="rent"
              checked={listingType === "rent"}
              onChange={() => setListingType("rent")}
            />
            For rent
          </label>
        </div>
      </fieldset>

      <label className="block">
        Location
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="block">
        {listingType === "rent" ? "Rent per month (€)" : "Price (€)"}
        <input
          type="number"
          min={0}
          step={1}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="block">
        Size (m²)
        <input
          type="number"
          min={0}
          step={1}
          value={mSquare}
          onChange={(e) => setMSquare(e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="block">
        Description
        <textarea
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClass}
        />
      </label>

      {error && <p className="text-red-600">{error}</p>}
      {saved && <p className="text-green-600">Changes saved.</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded border px-4 py-2 disabled:opacity-50"
      >
        {saving ? "Saving..." : isEdit ? "Save changes" : "Create property"}
      </button>
    </form>
  );
}
