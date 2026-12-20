"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      // Even if the request failed, leave the admin; the next admin page asks for a login.
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <button type="button" onClick={handleLogout} disabled={busy} className="rounded border px-3 py-1 disabled:opacity-50">
      {busy ? "Logging out..." : "Log out"}
    </button>
  );
}
