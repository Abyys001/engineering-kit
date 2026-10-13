import { NextResponse, type NextRequest } from "next/server"

// Next 16 renamed middleware to proxy. This is an optimistic gate only: it checks that a Better Auth session
// cookie exists (the API sets it on its own origin; cookies are shared across ports on localhost and across
// subdomains with a Domain attribute in production). The API still validates the session on every request.
const SESSION_COOKIES = ["better-auth.session_token", "__Secure-better-auth.session_token"]

export function proxy(request: NextRequest) {
  if (SESSION_COOKIES.some((name) => request.cookies.has(name))) return NextResponse.next()
  const url = request.nextUrl.clone()
  url.pathname = "/sign-in"
  url.search = `?next=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`
  return NextResponse.redirect(url)
}

export const config = { matcher: ["/projects/:path*", "/notifications/:path*", "/onboarding/:path*"] }
