import { NextRequest, NextResponse } from "next/server";

import {
  ACCESS_TOKEN_COOKIE_NAME,
  AUTH_ROLE_COOKIE_NAME,
  getDefaultHomeRoute,
  isAdminOnlyPath,
  isAuthPage,
  isProtectedPath,
  isSalesTeamPath,
  normalizeRole,
} from "@/lib/route-access";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
  const role = normalizeRole(request.cookies.get(AUTH_ROLE_COOKIE_NAME)?.value);

  // Use userRole cookie for auth check — accessToken is set on the backend domain
  // and is not visible to Vercel's middleware. userRole is set on the frontend domain.
  const isAuthenticated = !!(accessToken || role);

  if (isProtectedPath(pathname) && !isAuthenticated) {
    const signInUrl = new URL("/sign-in", request.url);
    if (pathname !== "/") {
      signInUrl.searchParams.set("next", `${pathname}${search}`);
    }
    return NextResponse.redirect(signInUrl);
  }

  if (isAuthenticated && role && isAdminOnlyPath(pathname) && role !== "admin") {
    return NextResponse.redirect(new URL(getDefaultHomeRoute(role), request.url));
  }

  if (isAuthenticated && role === "user" && isSalesTeamPath(pathname)) {
    return NextResponse.redirect(new URL(getDefaultHomeRoute(role), request.url));
  }

  if (isAuthenticated && isAuthPage(pathname)) {
    return NextResponse.redirect(new URL(getDefaultHomeRoute(role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/chat/:path*",
    "/dashboard/:path*",
    "/onboarding",
    "/salesteam_chatbot/:path*",
    "/sign-in",
    "/sign-up",
    "/login",
    "/signup",
  ],
};
