import Link from "next/link";
import AssetForm from "@/components/AssetForm";

export default function NewAssetPage() {
  return (
    <main className="space-y-4 p-4">
      <Link href="/admin" className="underline">
        ← All properties
      </Link>
      <h1 className="text-2xl font-bold">New property</h1>
      <AssetForm />
    </main>
  );
}
