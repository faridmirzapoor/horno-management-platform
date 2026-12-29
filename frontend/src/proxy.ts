import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/dashboard", "/change-password"];
const AUTH_PAGES = ["/login", "/register"];

export function proxy(req: NextRequest) {
  const authed = req.cookies.has("hf_auth");
  const { pathname, search } = req.nextUrl;

  if (pathname === "/") {
    return NextResponse.redirect(
      new URL(authed ? "/dashboard/profile" : "/login", req.url),
    );
  }

  if (PROTECTED.some((p) => pathname.startsWith(p)) && !authed) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  if (authed && AUTH_PAGES.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/dashboard/profile", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/change-password", "/login", "/register"],
};
