"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Asset, ListingType } from "@/lib/types";
import { adminFetch } from "@/lib/adminFetch";
import { ui } from "@/lib/ui";
import { CATEGORIES, CATEGORY_KEYS, TYPE_NAMES, type Category } from "@/lib/propertyTypes";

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

// Without an asset the form creates a new property (POST);
// with an asset it edits that property (PATCH).
export default function AssetForm({ asset }: { asset?: Asset }) {
  const router = useRouter();
  const isEdit = asset !== undefined;

  const [listingType, setListingType] = useState<ListingType>(asset?.listing_type ?? "sale");
  const [category, setCategory] = useState<Category | null>(asset?.category ?? null);
  const [subcategory, setSubcategory] = useState(asset?.subcategory ?? "");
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

    const path = isEdit ? `/assets/${asset.id}` : "/assets";

    try {
      const res = await adminFetch(path, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listing_type: listingType,
          category,
          subcategory: category && subcategory ? subcategory : null,
          location: toTextOrNull(location),
          price: toNumberOrNull(price),
          m_square: toNumberOrNull(mSquare),
          description: toTextOrNull(description),
        }),
      });

      if (!res.ok) {
        setError(
          res.status === 422
            ? "Μερικά πεδία δεν είναι έγκυρα. Ελέγξτε τα."
            : `Η αποθήκευση του ακινήτου απέτυχε (σφάλμα ${res.status}).`,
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
      setError("Δεν ήταν δυνατή η επικοινωνία με τον διακομιστή. Δοκιμάστε ξανά.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset>
        <legend className={ui.label}>Διαθέσιμο προς</legend>
        {/* Two big buttons instead of small radio circles; they are still radio inputs. */}
        <div className="mt-1 grid grid-cols-2 gap-2 sm:max-w-xs">
          {(["sale", "rent"] as const).map((type) => (
            <label
              key={type}
              className="relative cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-center text-sm font-medium transition has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-copper"
            >
              <input
                type="radio"
                name="listing_type"
                value={type}
                checked={listingType === type}
                onChange={() => setListingType(type)}
                className="sr-only"
              />
              {type === "sale" ? "Πώληση" : "Ενοικίαση"}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={ui.label}>Κατηγορία ακινήτου</legend>
        <div className="mt-1 grid grid-cols-3 gap-2 sm:max-w-md">
          {CATEGORY_KEYS.map((key) => (
            <label
              key={key}
              className="relative cursor-pointer rounded-lg border border-gray-300 px-3 py-2 text-center text-sm font-medium transition has-checked:border-copper has-checked:bg-copper/10 has-checked:text-copper-dark has-focus-visible:ring-2 has-focus-visible:ring-copper"
            >
              <input
                type="radio"
                name="category"
                value={key}
                checked={category === key}
                onChange={() => {
                  if (category !== key) setSubcategory("");
                  setCategory(key);
                }}
                className="sr-only"
              />
              {TYPE_NAMES.el.categories[key]}
            </label>
          ))}
        </div>

        {category && (
          <label className={`${ui.label} mt-3 sm:max-w-md`}>
            Υποκατηγορία
            <select
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className={ui.input}
            >
              <option value="">Επιλέξτε υποκατηγορία</option>
              {CATEGORIES[category].map((sub) => (
                <option key={sub} value={sub}>
                  {TYPE_NAMES.el.sub[category][sub]}
                </option>
              ))}
            </select>
          </label>
        )}

        {category && (
          <button
            type="button"
            onClick={() => {
              setCategory(null);
              setSubcategory("");
            }}
            className="mt-2 text-sm text-gray-500 underline hover:text-ink"
          >
            Καθαρισμός τύπου
          </button>
        )}
      </fieldset>

      <label className={ui.label}>
        Τοποθεσία
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="π.χ. Καλαμαριά, Θεσσαλονίκη"
          className={ui.input}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={ui.label}>
          {listingType === "rent" ? "Ενοίκιο ανά μήνα (€)" : "Τιμή (€)"}
          <input
            type="number"
            min={0}
            step={1}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={ui.input}
          />
        </label>

        <label className={ui.label}>
          Εμβαδόν (m²)
          <input
            type="number"
            min={0}
            step={1}
            value={mSquare}
            onChange={(e) => setMSquare(e.target.value)}
            className={ui.input}
          />
        </label>
      </div>

      <label className={ui.label}>
        Περιγραφή
        <textarea
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={ui.input}
        />
      </label>

      {error && <p className={ui.error}>{error}</p>}
      {saved && <p className={ui.success}>Οι αλλαγές αποθηκεύτηκαν.</p>}

      <button type="submit" disabled={saving} className={ui.primary}>
        {saving ? "Αποθήκευση..." : isEdit ? "Αποθήκευση αλλαγών" : "Δημιουργία ακινήτου"}
      </button>
    </form>
  );
}
