"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ui } from "@/lib/ui";
import { publicApiUrl } from "@/lib/config";

// Only go back to an admin page, never to another site (an "open redirect").
function safeNext(next: string | null): string {
  return next && next.startsWith("/admin") ? next : "/admin";
}

export default function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`${publicApiUrl()}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      if (res.status === 401) {
        setError("Λάθος email ή κωδικός.");
        return;
      }
      if (res.status === 429) {
        // Too many wrong passwords from this computer: the backend says how long to wait.
        const seconds = Number(res.headers.get("Retry-After"));
        const minutes = Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds / 60) : null;
        setError(
          minutes
            ? `Πάρα πολλές αποτυχημένες προσπάθειες. Δοκιμάστε ξανά σε ${minutes} ${minutes === 1 ? "λεπτό" : "λεπτά"}.`
            : "Πάρα πολλές αποτυχημένες προσπάθειες. Περιμένετε λίγο και δοκιμάστε ξανά.",
        );
        return;
      }
      if (!res.ok) {
        setError(`Η σύνδεση απέτυχε (σφάλμα ${res.status}).`);
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Δεν ήταν δυνατή η επικοινωνία με τον διακομιστή. Δοκιμάστε ξανά.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className={ui.label}>
        Email
        <input
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={ui.input}
        />
      </label>
      <label className={ui.label}>
        Κωδικός
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={ui.input}
        />
      </label>
      {error && <p className={ui.error}>{error}</p>}
      <button type="submit" disabled={busy} className={`${ui.primary} w-full py-2.5`}>
        {busy ? "Σύνδεση..." : "Σύνδεση"}
      </button>
    </form>
  );
}
