import { publicApiUrl } from "@/lib/config";

// Used by the admin's Client Components for every request that changes data.
// It sends the login cookie along and, if the session has ended,
// takes the realtor to the login page and back here afterwards.
export async function adminFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${publicApiUrl()}${path}`, {
    ...init,
    credentials: "include",
  });
  if (res.status === 401) {
    const next = encodeURIComponent(window.location.pathname);
    window.location.assign(`/login?next=${next}`);
  }
  return res;
}
