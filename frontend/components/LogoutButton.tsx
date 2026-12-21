"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { publicApiUrl } from "@/lib/config";

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await fetch(`${publicApiUrl()}/auth/logout`, {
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
    <button
      type="button"
      onClick={handleLogout}
      disabled={busy}
      className="rounded-lg border border-white/20 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/10 disabled:opacity-50"
    >
      {busy ? "Αποσύνδεση..." : "Αποσύνδεση"}
    </button>
  );
}
