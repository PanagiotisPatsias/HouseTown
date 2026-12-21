"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Asset, Slide } from "@/lib/types";
import { adminFetch } from "@/lib/adminFetch";
import { ui } from "@/lib/ui";

type PropertyOption = Pick<Asset, "id" | "location" | "listing_type">;

function uploadErrorMessage(fileName: string, status: number): string {
  if (status === 413) return `${fileName}: το αρχείο είναι πολύ μεγάλο (μέγιστο 10 MB).`;
  if (status === 415) return `${fileName}: επιτρέπονται μόνο εικόνες JPEG, PNG και WebP.`;
  return `${fileName}: η μεταφόρτωση απέτυχε (σφάλμα ${status}).`;
}

// One slide: photo, caption and link can be edited and saved separately.
function SlideRow({
  slide,
  index,
  count,
  properties,
  busy,
  onMove,
  onDelete,
}: {
  slide: Slide;
  index: number;
  count: number;
  properties: PropertyOption[];
  busy: boolean;
  onMove: (index: number, direction: -1 | 1) => void;
  onDelete: (slide: Slide) => void;
}) {
  const router = useRouter();
  const [caption, setCaption] = useState(slide.caption ?? "");
  const [assetId, setAssetId] = useState(slide.asset_id === null ? "" : String(slide.asset_id));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const changed = caption.trim() !== (slide.caption ?? "") || assetId !== (slide.asset_id === null ? "" : String(slide.asset_id));

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await adminFetch(`/slides/${slide.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caption: caption.trim() === "" ? null : caption.trim(),
          asset_id: assetId === "" ? null : Number(assetId),
        }),
      });
      setMessage(res.ok ? { ok: true, text: "Αποθηκεύτηκε." } : { ok: false, text: `Η αποθήκευση απέτυχε (σφάλμα ${res.status}).` });
      if (res.ok) router.refresh();
    } catch {
      setMessage({ ok: false, text: "Δεν ήταν δυνατή η επικοινωνία με τον διακομιστή." });
    }
    setSaving(false);
  }

  return (
    <li className={`${ui.card} flex flex-col gap-5 sm:flex-row`}>
      <div className="space-y-2 sm:w-64 sm:shrink-0">
        <img src={slide.url} alt={`Φωτογραφία ${index + 1}`} className="aspect-video w-full rounded-lg object-cover" />
        <div className="flex items-center justify-between text-sm">
          <span className={index === 0 ? "rounded-full bg-copper/20 px-2 py-0.5 text-xs font-semibold text-copper-dark" : "text-xs text-gray-500"}>
            {index === 0 ? "Εμφανίζεται πρώτη" : `#${index + 1}`}
          </span>
          <div className="flex gap-1">
            <button type="button" onClick={() => onMove(index, -1)} disabled={busy || index === 0} aria-label="Μετακίνηση πάνω" className={ui.icon}>
              ↑
            </button>
            <button type="button" onClick={() => onMove(index, 1)} disabled={busy || index === count - 1} aria-label="Μετακίνηση κάτω" className={ui.icon}>
              ↓
            </button>
            <button type="button" onClick={() => onDelete(slide)} disabled={busy} aria-label="Διαγραφή φωτογραφίας" className={ui.iconDanger}>
              ✕
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="flex-1 space-y-4">
        <label className={ui.label}>
          Λεζάντα <span className="font-normal text-gray-400">(προαιρετικά, εμφανίζεται πάνω στη φωτογραφία)</span>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={120}
            placeholder="π.χ. Διαμέρισμα με θέα στη θάλασσα στην Καλαμαριά"
            className={ui.input}
          />
        </label>
        <label className={ui.label}>
          Σύνδεση με ακίνητο <span className="font-normal text-gray-400">(προαιρετικά, προσθέτει κουμπί «Προβολή ακινήτου»)</span>
          <select value={assetId} onChange={(e) => setAssetId(e.target.value)} className={ui.input}>
            <option value="">Χωρίς σύνδεση</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                #{p.id} – {p.location ?? "Χωρίς τοποθεσία"} ({p.listing_type === "rent" ? "ενοικίαση" : "πώληση"})
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving || !changed} className={ui.primary}>
            {saving ? "Αποθήκευση..." : "Αποθήκευση"}
          </button>
          {message && <span className={`text-sm ${message.ok ? "text-green-700" : "text-red-700"}`}>{message.text}</span>}
        </div>
      </form>
    </li>
  );
}

export default function SlideManager({ slides, properties }: { slides: Slide[]; properties: PropertyOption[] }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [inputKey, setInputKey] = useState(0);

  async function handleUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (files.length === 0) return;
    setBusy(true);
    setErrors([]);

    const failed: string[] = [];
    // One at a time, so the slides keep the order the files were chosen in.
    for (const file of files) {
      const body = new FormData();
      body.append("file", file);
      try {
        const res = await adminFetch("/slides", { method: "POST", body });
        if (!res.ok) failed.push(uploadErrorMessage(file.name, res.status));
      } catch {
        failed.push(`${file.name}: δεν ήταν δυνατή η επικοινωνία με τον διακομιστή.`);
      }
    }

    setErrors(failed);
    setFiles([]);
    setInputKey((k) => k + 1);
    setBusy(false);
    router.refresh();
  }

  async function handleDelete(slide: Slide) {
    if (!window.confirm("Αφαίρεση αυτής της φωτογραφίας από το slideshow;")) return;
    setBusy(true);
    setErrors([]);
    try {
      const res = await adminFetch(`/slides/${slide.id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 404) setErrors([`Δεν ήταν δυνατή η διαγραφή της φωτογραφίας (σφάλμα ${res.status}).`]);
    } catch {
      setErrors(["Δεν ήταν δυνατή η επικοινωνία με τον διακομιστή."]);
    }
    setBusy(false);
    router.refresh();
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const ids = slides.map((s) => s.id);
    const target = index + direction;
    [ids[index], ids[target]] = [ids[target], ids[index]];

    setBusy(true);
    setErrors([]);
    try {
      const res = await adminFetch("/slides/order", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slide_ids: ids }),
      });
      if (!res.ok) setErrors([`Δεν ήταν δυνατή η αλλαγή σειράς (σφάλμα ${res.status}).`]);
    } catch {
      setErrors(["Δεν ήταν δυνατή η επικοινωνία με τον διακομιστή."]);
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleUpload} className={ui.uploadBox}>
        <input
          key={inputKey}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          className={ui.fileInput}
        />
        <button type="submit" disabled={busy || files.length === 0} className={ui.primary}>
          {busy ? "Εργασία..." : `Προσθήκη${files.length > 1 ? ` ${files.length} φωτογραφιών` : " φωτογραφίας"}`}
        </button>
        <span className="text-sm text-gray-500">Οι οριζόντιες (πλατιές) φωτογραφίες φαίνονται καλύτερα.</span>
      </form>

      {errors.length > 0 && (
        <ul className={ui.error}>
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      {slides.length === 0 ? (
        <p className={`${ui.card} text-sm text-gray-500`}>Δεν υπάρχουν φωτογραφίες ακόμα. Μέχρι να προσθέσετε, η αρχική σελίδα δείχνει ένα απλό banner.</p>
      ) : (
        <ul className="space-y-3">
          {slides.map((slide, index) => (
            <SlideRow
              key={slide.id}
              slide={slide}
              index={index}
              count={slides.length}
              properties={properties}
              busy={busy}
              onMove={handleMove}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
