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

  if (isProtectedPath(pathname) && !accessToken) {
    const signInUrl = new URL("/sign-in", request.url);
    if (pathname !== "/") {
      signInUrl.searchParams.set("next", `${pathname}${search}`);
    }
    return NextResponse.redirect(signInUrl);
  }

  if (accessToken && role && isAdminOnlyPath(pathname) && role !== "admin") {
    return NextResponse.redirect(new URL(getDefaultHomeRoute(role), request.url));
  }

  if (accessToken && role === "user" && isSalesTeamPath(pathname)) {
    return NextResponse.redirect(new URL(getDefaultHomeRoute(role), request.url));
  }

  if (accessToken && isAuthPage(pathname)) {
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
