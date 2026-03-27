export type AuthRole = "user" | "team" | "admin";

export const AUTH_ROLE_KEY = "userRole";
export const AUTH_ROLE_COOKIE_NAME = "userRole";
export const ACCESS_TOKEN_COOKIE_NAME = "accessToken";

export const CHAT_HOME_ROUTE = "/chat";
export const ADMIN_HOME_ROUTE = "/dashboard";
export const ADMIN_ONBOARDING_ROUTE = "/onboarding";
export const SALES_TEAM_HOME_ROUTE = "/salesteam_chatbot";

const AUTH_PAGES = new Set(["/sign-in", "/sign-up", "/login", "/signup"]);

export const normalizeRole = (role?: string | null): AuthRole | undefined => {
  if (role === "user" || role === "team" || role === "admin") {
    return role;
  }
  return undefined;
};

export const getDefaultHomeRoute = (role?: string | null) => {
  const normalizedRole = normalizeRole(role);

  if (normalizedRole === "admin") return ADMIN_HOME_ROUTE;
  if (normalizedRole === "team") return SALES_TEAM_HOME_ROUTE;
  return CHAT_HOME_ROUTE;
};

export const isAuthPage = (pathname: string) => AUTH_PAGES.has(pathname);

export const isSalesTeamPath = (pathname: string) =>
  pathname === SALES_TEAM_HOME_ROUTE || pathname.startsWith(`${SALES_TEAM_HOME_ROUTE}/`);

export const isAdminOnlyPath = (pathname: string) =>
  pathname === ADMIN_HOME_ROUTE ||
  pathname.startsWith(`${ADMIN_HOME_ROUTE}/`) ||
  pathname === ADMIN_ONBOARDING_ROUTE;

export const isProtectedPath = (pathname: string) =>
  pathname === CHAT_HOME_ROUTE ||
  pathname.startsWith(`${CHAT_HOME_ROUTE}/`) ||
  isAdminOnlyPath(pathname) ||
  isSalesTeamPath(pathname);
