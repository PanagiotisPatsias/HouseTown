"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Video } from "@/lib/types";
import { adminFetch } from "@/lib/adminFetch";
import { ui } from "@/lib/ui";

function uploadErrorMessage(fileName: string, status: number): string {
  if (status === 413) return `${fileName}: το αρχείο είναι πολύ μεγάλο (μέγιστο 200 MB).`;
  if (status === 415) return `${fileName}: επιτρέπονται μόνο βίντεο MP4, MOV και WebM.`;
  return `${fileName}: η μεταφόρτωση απέτυχε (σφάλμα ${status}).`;
}

export default function VideoManager({ assetId, videos }: { assetId: number; videos: Video[] }) {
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
    for (const file of files) {
      const body = new FormData();
      body.append("file", file);
      try {
        const res = await adminFetch(`/assets/${assetId}/videos`, { method: "POST", body });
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

  async function handleDelete(video: Video) {
    if (!window.confirm("Διαγραφή αυτού του βίντεο;")) return;
    setBusy(true);
    setErrors([]);
    try {
      const res = await adminFetch(`/assets/${assetId}/videos/${video.id}`, { method: "DELETE" });
      if (!res.ok) setErrors([`Δεν ήταν δυνατή η διαγραφή του βίντεο (σφάλμα ${res.status}).`]);
    } catch {
      setErrors(["Δεν ήταν δυνατή η επικοινωνία με τον διακομιστή."]);
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {videos.length === 0 ? (
        <p className="text-sm text-gray-500">Δεν υπάρχουν βίντεο ακόμα.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {videos.map((video, index) => (
            <li key={video.id} className="space-y-2 rounded-lg border border-gray-200 p-2">
              <video src={video.url} controls preload="metadata" className="w-full rounded-md bg-black" />
              <div className="flex items-center justify-between text-sm">
                <span className="text-xs text-gray-500">Βίντεο {index + 1}</span>
                <button
                  type="button"
                  onClick={() => handleDelete(video)}
                  disabled={busy}
                  className={`${ui.danger} px-3 py-1`}
                >
                  Διαγραφή
                </button>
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
          accept="video/mp4,video/quicktime,video/webm"
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          className={ui.fileInput}
        />
        <button
          type="submit"
          disabled={busy || files.length === 0}
          className={ui.primary}
        >
          {busy ? "Μεταφόρτωση..." : `Μεταφόρτωση${files.length > 1 ? ` ${files.length} βίντεο` : ""}`}
        </button>
      </form>
      {busy && <p className="text-sm text-gray-500">Τα μεγάλα βίντεο μπορεί να αργήσουν να ανέβουν.</p>}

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
