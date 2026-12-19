import Link from "next/link";

export default function AdminAssetNotFound() {
  return (
    <main className="space-y-2 p-4">
      <h1 className="text-2xl font-bold">Property not found</h1>
      <p>This property does not exist or was deleted.</p>
      <Link href="/admin" className="underline">
        Back to all properties
      </Link>
    </main>
  );
}
