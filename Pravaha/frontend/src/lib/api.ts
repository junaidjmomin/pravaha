import axios from "axios";

axios.defaults.withCredentials = true;

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const getAuthHeaders = () => ({
  Accept: "application/json",
});
