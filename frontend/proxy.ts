import { NextResponse, type NextRequest } from "next/server";

// A quick first check before any admin page renders: without the login cookie
// there is no point in rendering, so go straight to the login page.
// The real check (is the token valid?) happens in requireAdmin and in the backend.
export function proxy(request: NextRequest) {
  if (!request.cookies.has("housetown_admin")) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/admin/:path*",
};
