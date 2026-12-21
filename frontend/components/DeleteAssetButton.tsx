"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch } from "@/lib/adminFetch";
import { ui } from "@/lib/ui";

export default function DeleteAssetButton({ assetId, name }: { assetId: number; name: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Διαγραφή του «${name}»;\n\nΘα διαγραφούν και όλες οι φωτογραφίες και τα βίντεό του. Η ενέργεια δεν αναιρείται.`,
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
        setError(`Δεν ήταν δυνατή η διαγραφή του ακινήτου (σφάλμα ${res.status}).`);
        setDeleting(false);
        return;
      }
      router.push("/admin");
      // Make sure the list page loads fresh data without the deleted property.
      router.refresh();
    } catch {
      setError("Δεν ήταν δυνατή η επικοινωνία με τον διακομιστή. Δοκιμάστε ξανά.");
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        className={ui.danger}
      >
        {deleting ? "Διαγραφή..." : "Διαγραφή ακινήτου"}
      </button>
      {error && <p className={ui.error}>{error}</p>}
    </div>
  );
}
