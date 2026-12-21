import RequireAdmin from "@/components/RequireAdmin";
import Link from "next/link";
import AssetForm from "@/components/AssetForm";
import { ui } from "@/lib/ui";

export default function NewAssetPage() {
  return (
    <main className={ui.page}>
      <RequireAdmin>
        <Link href="/admin" className={ui.backLink}>
          ← Όλα τα ακίνητα
        </Link>
        <h1 className="text-2xl font-bold">Νέο ακίνητο</h1>
        <section className={`${ui.card} max-w-3xl`}>
          <p className={`${ui.cardHint} mb-5`}>Συμπληρώστε πρώτα τα στοιχεία. Μετά την αποθήκευση μπορείτε να προσθέσετε φωτογραφίες και βίντεο.</p>
          <AssetForm />
        </section>
      </RequireAdmin>
    </main>
  );
}
