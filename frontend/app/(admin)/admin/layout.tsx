import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import AdminNav, { AdminNavLinks } from "@/components/AdminNav";
import LogoutButton from "@/components/LogoutButton";

// Shows who is logged in. This is display only: the security check
// happens in each page (RequireAdmin) and in the backend.
async function AdminEmail() {
  const email = await requireAdmin();
  return <span className="hidden text-sm text-gray-400 sm:inline">{email}</span>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="sticky top-0 z-30 bg-ink text-white shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="flex items-center gap-2">
              <img src="/logo.png" alt="" width={193} height={120} className="h-10 w-auto" />
              <span className="text-xs font-semibold tracking-widest text-copper uppercase">Διαχείριση</span>
            </Link>
            <Suspense fallback={<AdminNavLinks active={null} />}>
              <AdminNav />
            </Suspense>
          </div>
          <div className="flex items-center gap-4">
            <Suspense fallback={null}>
              <AdminEmail />
            </Suspense>
            <Link href="/" target="_blank" className="text-sm text-gray-300 hover:text-white">
              Προβολή ιστοσελίδας ↗
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
