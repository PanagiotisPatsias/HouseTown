"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch } from "@/lib/adminFetch";

export default function DeleteAssetButton({ assetId, name }: { assetId: number; name: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${name}"?\n\nThis also deletes all its photos and videos. This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeleting(true);
    setError(null);
    try {
      const res = await adminFetch(`/assets/${assetId}`, {
        method: "DELETE",
      });
      // 404 means it is already gone, which is the result we wanted anyway.
      if (!res.ok && res.status !== 404) {
        setError(`Could not delete the property (error ${res.status}).`);
        setDeleting(false);
        return;
      }
      router.push("/admin");
      // Make sure the list page loads fresh data without the deleted property.
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        className="rounded border border-red-600 px-4 py-2 text-red-600 disabled:opacity-50"
      >
        {deleting ? "Deleting..." : "Delete property"}
      </button>
      {error && <p className="text-red-600">{error}</p>}
    </div>
  );
}
