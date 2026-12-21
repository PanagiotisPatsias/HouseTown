import { Suspense, type ReactNode } from "react";
import { requireAdmin } from "@/lib/auth";

// Renders its children only after the backend confirms the login.
// It must wrap the content inside each admin *page*: a check in the layout alone
// does not stop the page itself from rendering (see the Next.js auth guide).
async function Gate({ children }: { children: ReactNode }) {
  await requireAdmin();
  return children;
}

export default function RequireAdmin({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="p-4">Έλεγχος σύνδεσης...</p>}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
