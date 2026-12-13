import Link from "next/link";

export default function AssetNotFound() {
  return (
    <main className="space-y-2 p-4">
      <h1 className="text-2xl font-bold">Property not found</h1>
      <p>This property may have been removed.</p>
      <Link href="/" className="underline">
        Back to all properties
      </Link>
    </main>
  );
}
