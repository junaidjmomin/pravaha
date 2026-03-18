import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, AUTH_ROLE_COOKIE_NAME, getPostLoginRoute } from "@/lib/auth-client";

const PUBLIC_ROUTES = new Set(["/", "/login", "/signup", "/sign-in", "/sign-up"]);

const isProposalRoute = (pathname: string) => pathname.startsWith("/proposal");

const isAuthRoute = (pathname: string) =>
  pathname === "/login" ||
  pathname === "/signup" ||
  pathname.startsWith("/sign-in") ||
  pathname.startsWith("/sign-up");

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const role = request.cookies.get(AUTH_ROLE_COOKIE_NAME)?.value;

  if (token && isAuthRoute(pathname)) {
    return NextResponse.redirect(new URL(getPostLoginRoute(role), request.url));
  }

  if (PUBLIC_ROUTES.has(pathname) || isProposalRoute(pathname)) {
    return NextResponse.next();
  }

  if (!token) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)"],
};
