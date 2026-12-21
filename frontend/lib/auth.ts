// Server-only: checks the login cookie with the backend.
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiUrl } from "@/lib/config";

export const SESSION_COOKIE = "housetown_admin";

// Returns the admin's email, or sends the visitor to the login page.
// The backend is the one that decides: it checks the token's signature and expiry.
// cache() runs the check only once per request, even when several components call it.
export const requireAdmin = cache(async (): Promise<string> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await fetch(`${apiUrl()}/auth/me`, {
    headers: { Cookie: `${SESSION_COOKIE}=${token}` },
  });
  if (res.status === 401) redirect("/login");
  if (!res.ok) throw new Error(`Failed to check the login: ${res.status}`);

  const admin: { email: string } = await res.json();
  return admin.email;
});
