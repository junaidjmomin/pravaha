import {
  ADMIN_HOME_ROUTE,
  ADMIN_ONBOARDING_ROUTE,
  AUTH_ROLE_COOKIE_NAME,
  AUTH_ROLE_KEY,
  CHAT_HOME_ROUTE,
  getDefaultHomeRoute,
  isAdminOnlyPath,
  isAuthPage,
  isSalesTeamPath,
  type AuthRole,
} from "@/lib/route-access";

export const AUTH_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const LEGACY_AUTH_TOKEN_KEY = "accessToken";

const getSafeNextPath = (nextPath?: string | null) => {
  if (!nextPath || !nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return undefined;
  }
  return nextPath;
};

export const getPostLoginRoute = async (role?: string | null, nextPath?: string | null) => {
  const safeNextPath = getSafeNextPath(nextPath);

  if (role !== "admin") {
    const fallbackRoute = getDefaultHomeRoute(role);

    if (!safeNextPath) return fallbackRoute;
    if (isAuthPage(safeNextPath) || isAdminOnlyPath(safeNextPath)) {
      return fallbackRoute;
    }
    if (role === "user" && isSalesTeamPath(safeNextPath)) {
      return CHAT_HOME_ROUTE;
    }

    return safeNextPath;
  }

  try {
    const response = await fetch(`${AUTH_API_BASE_URL}/admin/onboarding`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      credentials: "include",
    });

    if (!response.ok) {
      return "/dashboard";
    }

    const data = await response.json();
    if (!data?.completed_at) {
      return ADMIN_ONBOARDING_ROUTE;
    }
  } catch {
    return ADMIN_HOME_ROUTE;
  }

  if (!safeNextPath || isAuthPage(safeNextPath)) {
    return ADMIN_HOME_ROUTE;
  }

  return safeNextPath;
};

const cookieOptions = (maxAgeSeconds: number) => {
  const secure = typeof window !== "undefined" && window.location.protocol === "https:";
  return [
    `Max-Age=${maxAgeSeconds}`,
    "Path=/",
    "SameSite=Lax",
    secure ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
};

const setCookie = (name: string, value: string, maxAgeSeconds: number) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; ${cookieOptions(maxAgeSeconds)}`;
};

const clearCookie = (name: string) => {
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
};

export const setAuthSession = (role: AuthRole, expiresInSeconds = 60 * 60 * 6) => {
  if (typeof window === "undefined") return;

  localStorage.setItem(AUTH_ROLE_KEY, role);
  localStorage.removeItem(LEGACY_AUTH_TOKEN_KEY);
  setCookie(AUTH_ROLE_COOKIE_NAME, role, expiresInSeconds);
};

export const clearAuthSession = async () => {
  if (typeof window === "undefined") return;

  try {
    await fetch(`${AUTH_API_BASE_URL}/logout`, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      credentials: "include",
    });
  } catch {
    // Clear local role state even if the backend cookie clear fails.
  }

  localStorage.removeItem(AUTH_ROLE_KEY);
  localStorage.removeItem(LEGACY_AUTH_TOKEN_KEY);
  clearCookie(AUTH_ROLE_COOKIE_NAME);
};

export const signInWithCredentials = async (identifier: string, password: string) => {
  const body = new URLSearchParams();
  body.set("username", identifier);
  body.set("password", password);

  const response = await fetch(`${AUTH_API_BASE_URL}/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    credentials: "include",
    body,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail || "Unable to sign in");
  }

  const role = (data.role || "user") as AuthRole;
  setAuthSession(role);
  return { role };
};

export const registerAndSignIn = async ({
  username,
  email,
  password,
}: {
  username: string;
  email: string;
  password: string;
}) => {
  const response = await fetch(`${AUTH_API_BASE_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ username, email, password }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail || "Unable to create account");
  }

  return signInWithCredentials(username, password);
};
