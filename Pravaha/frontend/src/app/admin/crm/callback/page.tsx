"use client";

/**
 * HubSpot OAuth callback page.
 *
 * After the user approves on HubSpot, the browser lands here with ?code=...
 * This page reads the code from the URL and POSTs it directly to the backend
 * (with the auth token from localStorage) — no redirect chain, no code expiry.
 */

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getAuthHeaders() {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function HubSpotCallbackPage() {
  return (
    <Suspense fallback={<p role="status">Loading CRM connection...</p>}>
      <HubSpotCallbackContent />
    </Suspense>
  );
}

function HubSpotCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<"exchanging" | "success" | "error">("exchanging");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    if (error || !code) {
      setStatus("error");
      setErrorMsg(error || "No authorization code received from HubSpot.");
      setTimeout(() => router.replace("/dashboard/settings?crm=denied"), 2000);
      return;
    }

    const headers = getAuthHeaders();
    if (!headers.Authorization) {
      setStatus("error");
      setErrorMsg("Not logged in. Please log in and try again.");
      setTimeout(() => router.replace("/login"), 2000);
      return;
    }

    axios
      .post(
        `${API_BASE_URL}/admin/crm/exchange`,
        { code },
        { headers }
      )
      .then(() => {
        setStatus("success");
        router.replace("/dashboard/settings?crm=connected");
      })
      .catch((err) => {
        setStatus("error");
        const detail =
          err?.response?.data?.detail || err?.message || "Token exchange failed.";
        setErrorMsg(detail);
      });
  }, [searchParams, router]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, sans-serif",
        background: "#0a0a0a",
        color: "#fafafa",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: 420 }}>
        {status === "exchanging" && (
          <>
            <h2 style={{ marginBottom: 8 }}>Connecting HubSpot...</h2>
            <p style={{ color: "#888" }}>Exchanging authorization code.</p>
          </>
        )}
        {status === "success" && (
          <>
            <h2 style={{ marginBottom: 8, color: "#22c55e" }}>Connected!</h2>
            <p style={{ color: "#888" }}>Redirecting to settings...</p>
          </>
        )}
        {status === "error" && (
          <>
            <h2 style={{ marginBottom: 8, color: "#ef4444" }}>Connection Failed</h2>
            <p style={{ color: "#aaa", fontSize: 14 }}>{errorMsg}</p>
          </>
        )}
      </div>
    </div>
  );
}
