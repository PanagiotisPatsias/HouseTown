"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Image } from "@/lib/types";
import { adminFetch } from "@/lib/adminFetch";
import { ui } from "@/lib/ui";

// Turn a failed response into a message the realtor can understand.
function uploadErrorMessage(fileName: string, status: number): string {
  if (status === 413) return `${fileName}: το αρχείο είναι πολύ μεγάλο (μέγιστο 10 MB).`;
  if (status === 415) return `${fileName}: επιτρέπονται μόνο εικόνες JPEG, PNG και WebP.`;
  return `${fileName}: η μεταφόρτωση απέτυχε (σφάλμα ${status}).`;
}

export default function ImageManager({ assetId, images }: { assetId: number; images: Image[] }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  // Changing the key empties the file input after an upload.
  const [inputKey, setInputKey] = useState(0);

  async function handleUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (files.length === 0) return;
    setBusy(true);
    setErrors([]);

    const failed: string[] = [];
    // One request per file, one after another, so the positions stay in upload order.
    for (const file of files) {
      const body = new FormData();
      body.append("file", file);
      try {
        const res = await adminFetch(`/assets/${assetId}/images`, { method: "POST", body });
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

  async function handleDelete(image: Image) {
    if (!window.confirm("Διαγραφή αυτής της φωτογραφίας;")) return;
    setBusy(true);
    setErrors([]);
    try {
      const res = await adminFetch(`/assets/${assetId}/images/${image.id}`, { method: "DELETE" });
      if (!res.ok) setErrors([`Δεν ήταν δυνατή η διαγραφή της φωτογραφίας (σφάλμα ${res.status}).`]);
    } catch {
      setErrors(["Δεν ήταν δυνατή η επικοινωνία με τον διακομιστή."]);
    }
    setBusy(false);
    router.refresh();
  }

  // Swap a photo with its neighbour and send the full new order to the backend.
  async function handleMove(index: number, direction: -1 | 1) {
    const ids = images.map((image) => image.id);
    const target = index + direction;
    [ids[index], ids[target]] = [ids[target], ids[index]];

    setBusy(true);
    setErrors([]);
    try {
      const res = await adminFetch(`/assets/${assetId}/images/order`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_ids: ids }),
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
      {images.length === 0 ? (
        <p className="text-sm text-gray-500">Δεν υπάρχουν φωτογραφίες ακόμα. Η πρώτη φωτογραφία γίνεται το εξώφυλλο.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
          {images.map((image, index) => (
            <li key={image.id} className="space-y-2 rounded-lg border border-gray-200 p-2">
              <img src={image.url} alt={`Φωτογραφία ${index + 1}`} className="aspect-[4/3] w-full rounded-md object-cover" />
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className={index === 0 ? "rounded-full bg-copper/20 px-2 py-0.5 text-xs font-semibold text-copper-dark" : "text-xs text-gray-500"}>
                  {index === 0 ? "Εξώφυλλο" : `#${index + 1}`}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(index, -1)}
                    disabled={busy || index === 0}
                    aria-label="Μετακίνηση αριστερά"
                    className={ui.icon}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={busy || index === images.length - 1}
                    aria-label="Μετακίνηση δεξιά"
                    className={ui.icon}
                  >
                    →
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(image)}
                    disabled={busy}
                    aria-label="Διαγραφή φωτογραφίας"
                    className={ui.iconDanger}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleUpload} className={ui.uploadBox}>
        <input
          key={inputKey}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          className={ui.fileInput}
        />
        <button
          type="submit"
          disabled={busy || files.length === 0}
          className={ui.primary}
        >
          {busy ? "Μεταφόρτωση..." : `Μεταφόρτωση${files.length > 1 ? ` ${files.length} φωτογραφιών` : ""}`}
        </button>
      </form>

      {errors.length > 0 && (
        <ul className={ui.error}>
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
