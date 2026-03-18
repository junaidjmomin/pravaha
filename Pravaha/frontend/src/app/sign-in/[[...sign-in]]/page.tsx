"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { clearAuthSession, getPostLoginRoute, signInWithCredentials } from "@/lib/auth-client";

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@example.com", password: "pass" },
  { label: "Team", email: "team@example.com", password: "pass" },
  { label: "User", email: "user@example.com", password: "pass" },
];

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("pass");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    clearAuthSession();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { role } = await signInWithCredentials(email.trim(), password);
      toast.success("Signed in successfully");
      router.replace(getPostLoginRoute(role));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to sign in";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setEmail(account.email);
    setPassword(account.password);
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#FAFAF5", backgroundImage: "radial-gradient(circle at top left, rgba(99,102,241,0.12), transparent 30%), linear-gradient(#E5E5DD 1px, transparent 1px), linear-gradient(90deg, #E5E5DD 1px, transparent 1px)", backgroundSize: "auto, 24px 24px, 24px 24px", display: "grid", placeItems: "center", padding: "24px" }}>
      <div style={{ width: "min(100%, 1040px)", display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "24px" }}>
        <section style={{ backgroundColor: "#FFFFFF", border: "3px solid #1A1A1A", borderRadius: "28px", boxShadow: "10px 10px 0px #1A1A1A", padding: "28px" }}>
          <div style={{ display: "inline-flex", padding: "8px 12px", border: "2px solid #1A1A1A", borderRadius: "999px", backgroundColor: "#EEF2FF", fontSize: "0.7rem", fontWeight: 800, color: "#4F46E5", marginBottom: "18px" }}>Local JWT Sign In</div>
          <h1 style={{ margin: 0, fontSize: "clamp(2rem, 4vw, 3.5rem)", lineHeight: 1, fontWeight: 900, color: "#111827" }}>Welcome back to Pravaha</h1>
          <p style={{ marginTop: "12px", marginBottom: "24px", color: "#4B5563", fontSize: "1rem", maxWidth: "52ch" }}>Sign in with the backend JWT flow. Use one of the demo accounts or your local registered user.</p>

          <form onSubmit={handleSubmit} style={{ display: "grid", gap: "16px" }}>
            <label style={{ display: "grid", gap: "8px" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 800 }}>Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" type="email" placeholder="admin@example.com" style={{ width: "100%", border: "2px solid #1A1A1A", borderRadius: "14px", padding: "14px 16px", fontSize: "1rem", boxShadow: "4px 4px 0px #1A1A1A", outline: "none" }} />
            </label>
            <label style={{ display: "grid", gap: "8px" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 800 }}>Password</span>
              <input value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" type="password" placeholder="pass" style={{ width: "100%", border: "2px solid #1A1A1A", borderRadius: "14px", padding: "14px 16px", fontSize: "1rem", boxShadow: "4px 4px 0px #1A1A1A", outline: "none" }} />
            </label>

            {error ? <div style={{ border: "2px solid #1A1A1A", borderRadius: "14px", backgroundColor: "#FEF2F2", color: "#991B1B", padding: "12px 14px", fontWeight: 600 }}>{error}</div> : null}

            <button type="submit" disabled={loading} style={{ padding: "14px 18px", border: "2px solid #1A1A1A", borderRadius: "14px", backgroundColor: loading ? "#9CA3AF" : "#111827", color: "#FFFFFF", boxShadow: "5px 5px 0px #1A1A1A", fontWeight: 800, cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div style={{ marginTop: "18px", display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {DEMO_ACCOUNTS.map((account) => (
              <button key={account.label} type="button" onClick={() => fillDemo(account)} style={{ padding: "10px 12px", border: "2px solid #1A1A1A", borderRadius: "999px", backgroundColor: "#F8FAFC", boxShadow: "3px 3px 0px #1A1A1A", fontWeight: 700, cursor: "pointer" }}>
                {account.label} demo
              </button>
            ))}
          </div>

          <p style={{ marginTop: "18px", marginBottom: 0, fontSize: "0.95rem", color: "#4B5563" }}>
            New here? <Link href="/sign-up" style={{ color: "#4F46E5", fontWeight: 800 }}>Create an account</Link>
          </p>
        </section>

        <aside style={{ display: "grid", gap: "16px" }}>
          <div style={{ backgroundColor: "#111827", color: "#FFFFFF", border: "3px solid #1A1A1A", borderRadius: "28px", boxShadow: "10px 10px 0px #1A1A1A", padding: "24px" }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 900, letterSpacing: "0.12em", textTransform: "uppercase", color: "#A5B4FC", marginBottom: "12px" }}>Local Workflow</div>
            <div style={{ display: "grid", gap: "12px" }}>
              <div style={{ padding: "12px 14px", backgroundColor: "#1F2937", borderRadius: "16px", border: "2px solid rgba(255,255,255,0.12)" }}>1. Sign in against `localhost:8000/token`.</div>
              <div style={{ padding: "12px 14px", backgroundColor: "#1F2937", borderRadius: "16px", border: "2px solid rgba(255,255,255,0.12)" }}>2. Session token and role are stored locally and in cookies.</div>
              <div style={{ padding: "12px 14px", backgroundColor: "#1F2937", borderRadius: "16px", border: "2px solid rgba(255,255,255,0.12)" }}>3. Protected pages route to `/dashboard` for admin or `/chat` for everyone else.</div>
            </div>
          </div>
          <div style={{ backgroundColor: "#EEF2FF", border: "3px solid #1A1A1A", borderRadius: "28px", boxShadow: "10px 10px 0px #1A1A1A", padding: "24px" }}>
            <div style={{ fontWeight: 900, fontSize: "1.1rem" }}>Demo accounts</div>
            <p style={{ marginTop: "8px", marginBottom: "16px", color: "#374151" }}>These are the seeded backend users.</p>
            <div style={{ display: "grid", gap: "8px", fontSize: "0.95rem" }}>
              <div><strong>Admin:</strong> admin@example.com / pass</div>
              <div><strong>Team:</strong> team@example.com / pass</div>
              <div><strong>User:</strong> user@example.com / pass</div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
