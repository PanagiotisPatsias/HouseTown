"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Video } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function uploadErrorMessage(fileName: string, status: number): string {
  if (status === 413) return `${fileName}: the file is too large (max 200 MB).`;
  if (status === 415) return `${fileName}: only MP4, MOV and WebM videos are allowed.`;
  return `${fileName}: upload failed (error ${status}).`;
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
        const res = await fetch(`${API_URL}/assets/${assetId}/videos`, { method: "POST", body });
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

  async function handleDelete(video: Video) {
    if (!window.confirm("Delete this video?")) return;
    setBusy(true);
    setErrors([]);
    try {
      const res = await fetch(`${API_URL}/assets/${assetId}/videos/${video.id}`, { method: "DELETE" });
      if (!res.ok) setErrors([`Could not delete the video (error ${res.status}).`]);
    } catch {
      setErrors(["Could not reach the server."]);
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {videos.length === 0 ? (
        <p>No videos yet.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {videos.map((video, index) => (
            <li key={video.id} className="space-y-2 rounded border p-2">
              <video src={video.url} controls preload="metadata" className="w-full rounded" />
              <div className="flex items-center justify-between text-sm">
                <span>Video {index + 1}</span>
                <button
                  type="button"
                  onClick={() => handleDelete(video)}
                  disabled={busy}
                  className="rounded border px-2 text-red-600 disabled:opacity-30"
                >
                  Delete
                </button>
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
          accept="video/mp4,video/quicktime,video/webm"
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
        />
        <button
          type="submit"
          disabled={busy || files.length === 0}
          className="rounded border px-4 py-2 disabled:opacity-50"
        >
          {busy ? "Uploading..." : `Upload${files.length > 1 ? ` ${files.length} videos` : ""}`}
        </button>
      </form>
      {busy && <p className="text-sm">Large videos can take a while to upload.</p>}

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
