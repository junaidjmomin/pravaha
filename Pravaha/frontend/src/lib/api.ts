import axios from "axios";
import { AUTH_TOKEN_KEY } from "@/lib/auth-client";

axios.defaults.withCredentials = true;

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const getAuthHeaders = () => {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};
