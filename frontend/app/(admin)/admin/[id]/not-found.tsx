import Link from "next/link";
import { ui } from "@/lib/ui";

export default function AdminAssetNotFound() {
  return (
    <main className={ui.page}>
      <div className={`${ui.card} space-y-3 text-center`}>
        <h1 className="text-2xl font-bold">Το ακίνητο δεν βρέθηκε</h1>
        <p className="text-gray-500">Αυτό το ακίνητο δεν υπάρχει ή έχει διαγραφεί.</p>
        <Link href="/admin" className={ui.secondary}>
          ← Πίσω σε όλα τα ακίνητα
        </Link>
      </div>
    </main>
  );
}
