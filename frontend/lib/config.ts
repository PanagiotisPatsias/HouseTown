// The backend addresses, from .env.local (or the server's environment).
// A missing value gives a clear message instead of a confusing "fetch failed".

// Used by the Next.js server (pages, login check). Can be an internal address.
export function apiUrl(): string {
  const url = process.env.API_URL;
  if (!url) throw new Error("API_URL is not set. Add it to frontend/.env.local (see .env.example).");
  return url.replace(/\/$/, "");
}

// Used by the browser (admin actions, login). Must be reachable from the
// visitor's computer, so it's the public address of the API.
// Written out in full (process.env.NEXT_PUBLIC_API_URL) so Next.js can put the value into the browser code.
export function publicApiUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new Error("NEXT_PUBLIC_API_URL is not set. Add it to frontend/.env.local (see .env.example).");
  return url.replace(/\/$/, "");
}
