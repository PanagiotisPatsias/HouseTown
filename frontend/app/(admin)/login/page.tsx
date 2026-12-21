import { Suspense } from "react";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import { ui } from "@/lib/ui";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <img src="/logo.png" alt="House Town Real Estate" width={193} height={120} className="h-24 w-auto" />
          <p className="text-xs font-semibold tracking-widest text-copper uppercase">Διαχείριση</p>
        </div>
        <div className={`${ui.card} space-y-5`}>
          <h1 className="text-xl font-bold">Σύνδεση</h1>
          {/* LoginForm reads ?next= from the URL, which is only known at request time. */}
          <Suspense fallback={<p className="text-gray-500">Φόρτωση...</p>}>
            <LoginForm />
          </Suspense>
        </div>
        <Link href="/" className="block text-center text-sm text-gray-400 hover:text-white">
          ← Πίσω στην ιστοσελίδα
        </Link>
      </div>
    </main>
  );
}
