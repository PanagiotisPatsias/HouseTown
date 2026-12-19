"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Image } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Turn a failed response into a message the realtor can understand.
function uploadErrorMessage(fileName: string, status: number): string {
  if (status === 413) return `${fileName}: the file is too large (max 10 MB).`;
  if (status === 415) return `${fileName}: only JPEG, PNG and WebP images are allowed.`;
  return `${fileName}: upload failed (error ${status}).`;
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
        const res = await fetch(`${API_URL}/assets/${assetId}/images`, { method: "POST", body });
        if (!res.ok) failed.push(uploadErrorMessage(file.name, res.status));
      } catch {
        failed.push(`${file.name}: could not reach the server.`);
      }
    }

    setErrors(failed);
    setFiles([]);
    setInputKey((k) => k + 1);
    setBusy(false);
    router.refresh();
  }

  async function handleDelete(image: Image) {
    if (!window.confirm("Delete this photo?")) return;
    setBusy(true);
    setErrors([]);
    try {
      const res = await fetch(`${API_URL}/assets/${assetId}/images/${image.id}`, { method: "DELETE" });
      if (!res.ok) setErrors([`Could not delete the photo (error ${res.status}).`]);
    } catch {
      setErrors(["Could not reach the server."]);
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
      const res = await fetch(`${API_URL}/assets/${assetId}/images/order`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_ids: ids }),
      });
      if (!res.ok) setErrors([`Could not change the order (error ${res.status}).`]);
    } catch {
      setErrors(["Could not reach the server."]);
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {images.length === 0 ? (
        <p>No photos yet. The first photo becomes the cover.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <li key={image.id} className="space-y-2 rounded border p-2">
              <img src={image.url} alt={`Photo ${index + 1}`} className="h-32 w-full rounded object-cover" />
              <div className="flex items-center justify-between gap-2 text-sm">
                <span>{index === 0 ? "Cover" : `#${index + 1}`}</span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(index, -1)}
                    disabled={busy || index === 0}
                    aria-label="Move left"
                    className="rounded border px-2 disabled:opacity-30"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={busy || index === images.length - 1}
                    aria-label="Move right"
                    className="rounded border px-2 disabled:opacity-30"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(image)}
                    disabled={busy}
                    aria-label="Delete photo"
                    className="rounded border px-2 text-red-600 disabled:opacity-30"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleUpload} className="flex flex-wrap items-center gap-2">
        <input
          key={inputKey}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
        />
        <button
          type="submit"
          disabled={busy || files.length === 0}
          className="rounded border px-4 py-2 disabled:opacity-50"
        >
          {busy ? "Working..." : `Upload${files.length > 1 ? ` ${files.length} photos` : ""}`}
        </button>
      </form>

      {errors.length > 0 && (
        <ul className="text-red-600">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
