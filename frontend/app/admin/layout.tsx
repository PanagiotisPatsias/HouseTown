import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

// Shows who is logged in. This is display only: the security check
// happens in each page (RequireAdmin) and in the backend.
async function AdminEmail() {
  const email = await requireAdmin();
  return <span className="text-sm">{email}</span>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div>
      <header className="flex items-center justify-between gap-4 border-b p-4">
        <Link href="/admin" className="font-bold">
          HouseTown Admin
        </Link>
        <div className="flex items-center gap-4">
          <Suspense fallback={null}>
            <AdminEmail />
          </Suspense>
          <LogoutButton />
        </div>
      </header>
      {children}
    </div>
  );
}
