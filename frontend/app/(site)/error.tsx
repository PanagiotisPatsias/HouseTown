"use client";

import { useEffect } from "react";

export default function HomeError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="space-y-2 p-4">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p>We could not load the properties. Please try again.</p>
      <button onClick={() => retry()} className="rounded border px-4 py-2">
        Try again
      </button>
    </main>
  );
}
