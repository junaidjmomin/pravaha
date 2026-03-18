"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type CSSProperties, type FormEvent } from "react";
import toast from "react-hot-toast";
import { useSignUp } from "@clerk/nextjs/legacy";
import { getPostLoginRoute, registerAndSignIn } from "@/lib/auth-client";

const pageShellStyle: CSSProperties = {
  minHeight: "100vh",
  backgroundColor: "#FAFAF5",
  backgroundImage:
    "radial-gradient(circle at top right, rgba(245,158,11,0.14), transparent 28%), linear-gradient(#E5E5DD 1px, transparent 1px), linear-gradient(90deg, #E5E5DD 1px, transparent 1px)",
  backgroundSize: "auto, 24px 24px, 24px 24px",
  display: "grid",
  placeItems: "center",
  padding: "24px",
};

const cardStyle: CSSProperties = {
  backgroundColor: "#FFFFFF",
  border: "3px solid #1A1A1A",
  borderRadius: "28px",
  boxShadow: "10px 10px 0px #1A1A1A",
  padding: "28px",
};

const darkCardStyle: CSSProperties = {
  ...cardStyle,
  backgroundColor: "#111827",
  color: "#FFFFFF",
};

const inputStyle: CSSProperties = {
  width: "100%",
  border: "2px solid #1A1A1A",
  borderRadius: "14px",
  padding: "14px 16px",
  fontSize: "1rem",
  boxShadow: "4px 4px 0px #1A1A1A",
  outline: "none",
};

const CLERK_ENABLED = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default function SignUpPage() {
  if (CLERK_ENABLED) {
    return <ClerkBackedSignUp />;
  }

  return <LocalSignUp />;
}

function LocalSignUp() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { role } = await registerAndSignIn({
        username: username.trim(),
        email: email.trim(),
        password,
      });
      toast.success("Account created");
      router.replace(getPostLoginRoute(role));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to create account";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageShellStyle}>
      <div style={{ width: "min(100%, 1040px)", display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: "24px" }}>
        <aside style={darkCardStyle}>
          <div style={{ display: "inline-flex", padding: "8px 12px", border: "2px solid #1A1A1A", borderRadius: "999px", backgroundColor: "#FEF3C7", fontSize: "0.7rem", fontWeight: 800, color: "#92400E", marginBottom: "18px" }}>Local JWT Sign Up</div>
          <h1 style={{ margin: 0, fontSize: "clamp(2rem, 4vw, 3.5rem)", lineHeight: 1, fontWeight: 900 }}>Create your Pravaha account</h1>
          <p style={{ marginTop: "12px", marginBottom: "24px", color: "#D1D5DB", fontSize: "1rem" }}>Register a local backend user, then sign in with the generated JWT session. New accounts default to the `user` role.</p>

          <div style={{ display: "grid", gap: "12px" }}>
            <div style={{ padding: "14px 16px", backgroundColor: "#1F2937", borderRadius: "16px", border: "2px solid rgba(255,255,255,0.12)" }}>Use a unique username and email.</div>
            <div style={{ padding: "14px 16px", backgroundColor: "#1F2937", borderRadius: "16px", border: "2px solid rgba(255,255,255,0.12)" }}>After registration, the form signs you in automatically.</div>
            <div style={{ padding: "14px 16px", backgroundColor: "#1F2937", borderRadius: "16px", border: "2px solid rgba(255,255,255,0.12)" }}>Add Clerk keys to switch this page to Clerk-backed signup.</div>
          </div>
        </aside>

        <section style={cardStyle}>
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: "16px" }}>
            <label style={{ display: "grid", gap: "8px" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 800 }}>Username</span>
              <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" type="text" placeholder="cleo-founder" style={inputStyle} />
            </label>
            <label style={{ display: "grid", gap: "8px" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 800 }}>Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" type="email" placeholder="you@company.com" style={inputStyle} />
            </label>
            <label style={{ display: "grid", gap: "8px" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: 800 }}>Password</span>
              <input value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" type="password" placeholder="Choose a secure password" style={inputStyle} />
            </label>

            {error ? <div style={{ border: "2px solid #1A1A1A", borderRadius: "14px", backgroundColor: "#FEF2F2", color: "#991B1B", padding: "12px 14px", fontWeight: 600 }}>{error}</div> : null}

            <button type="submit" disabled={loading} style={{ padding: "14px 18px", border: "2px solid #1A1A1A", borderRadius: "14px", backgroundColor: loading ? "#9CA3AF" : "#4F46E5", color: "#FFFFFF", boxShadow: "5px 5px 0px #1A1A1A", fontWeight: 800, cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p style={{ marginTop: "18px", marginBottom: 0, fontSize: "0.95rem", color: "#4B5563" }}>
            Already have an account? <Link href="/sign-in" style={{ color: "#4F46E5", fontWeight: 800 }}>Sign in</Link>
          </p>
        </section>
      </div>
    </div>
  );
}

function ClerkBackedSignUp() {
  const router = useRouter();
  const { isLoaded, signUp, setActive } = useSignUp();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const currentStepLabel = useMemo(
    () => (pendingVerification ? "Clerk Email Verification" : "Clerk Sign Up"),
    [pendingVerification],
  );

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLoaded || !signUp) return;

    setLoading(true);
    setError("");

    try {
      await signUp.create({
        emailAddress: email.trim(),
        password,
        unsafeMetadata: { username: username.trim() },
      });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
      toast.success("Verification code sent to your email");
    } catch (err: any) {
      const message = err?.errors?.[0]?.longMessage || err?.errors?.[0]?.message || "Unable to start Clerk signup";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLoaded || !signUp) return;

    setLoading(true);
    setError("");

    try {
      const result = await signUp.attemptEmailAddressVerification({ code: verificationCode.trim() });
      if (result.status !== "complete") {
        throw new Error("Email verification is not complete yet");
      }

      if (result.createdSessionId && setActive) {
        await setActive({ session: result.createdSessionId });
      }

      const { role } = await registerAndSignIn({
        username: username.trim(),
        email: email.trim(),
        password,
      });

      toast.success("Account created with Clerk and local session");
      router.replace(getPostLoginRoute(role));
    } catch (err: any) {
      const message = err?.errors?.[0]?.longMessage || err?.errors?.[0]?.message || (err instanceof Error ? err.message : "Unable to complete signup");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageShellStyle}>
      <div style={{ width: "min(100%, 1040px)", display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: "24px" }}>
        <aside style={darkCardStyle}>
          <div style={{ display: "inline-flex", padding: "8px 12px", border: "2px solid #1A1A1A", borderRadius: "999px", backgroundColor: "#DBEAFE", fontSize: "0.7rem", fontWeight: 800, color: "#1D4ED8", marginBottom: "18px" }}>{currentStepLabel}</div>
          <h1 style={{ margin: 0, fontSize: "clamp(2rem, 4vw, 3.5rem)", lineHeight: 1, fontWeight: 900 }}>Create your Pravaha account</h1>
          <p style={{ marginTop: "12px", marginBottom: "24px", color: "#D1D5DB", fontSize: "1rem" }}>Clerk handles identity verification here. After verification, Pravaha creates the matching backend user and signs you straight into the local app.</p>

          <div style={{ display: "grid", gap: "12px" }}>
            <div style={{ padding: "14px 16px", backgroundColor: "#1F2937", borderRadius: "16px", border: "2px solid rgba(255,255,255,0.12)" }}>Step 1: Create the Clerk account with your email and password.</div>
            <div style={{ padding: "14px 16px", backgroundColor: "#1F2937", borderRadius: "16px", border: "2px solid rgba(255,255,255,0.12)" }}>Step 2: Enter the email verification code.</div>
            <div style={{ padding: "14px 16px", backgroundColor: "#1F2937", borderRadius: "16px", border: "2px solid rgba(255,255,255,0.12)" }}>Step 3: Pravaha mirrors the user into the local backend and stores the JWT session.</div>
          </div>
        </aside>

        <section style={cardStyle}>
          {!pendingVerification ? (
            <form onSubmit={handleCreate} style={{ display: "grid", gap: "16px" }}>
              <label style={{ display: "grid", gap: "8px" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 800 }}>Username</span>
                <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" type="text" placeholder="cleo-founder" style={inputStyle} />
              </label>
              <label style={{ display: "grid", gap: "8px" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 800 }}>Email</span>
                <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" type="email" placeholder="you@company.com" style={inputStyle} />
              </label>
              <label style={{ display: "grid", gap: "8px" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 800 }}>Password</span>
                <input value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" type="password" placeholder="Choose a secure password" style={inputStyle} />
              </label>

              {error ? <div style={{ border: "2px solid #1A1A1A", borderRadius: "14px", backgroundColor: "#FEF2F2", color: "#991B1B", padding: "12px 14px", fontWeight: 600 }}>{error}</div> : null}

              <button type="submit" disabled={loading || !isLoaded} style={{ padding: "14px 18px", border: "2px solid #1A1A1A", borderRadius: "14px", backgroundColor: loading ? "#9CA3AF" : "#2563EB", color: "#FFFFFF", boxShadow: "5px 5px 0px #1A1A1A", fontWeight: 800, cursor: loading ? "not-allowed" : "pointer" }}>
                {loading ? "Starting Clerk signup..." : "Create Account with Clerk"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} style={{ display: "grid", gap: "16px" }}>
              <div style={{ fontSize: "0.95rem", color: "#4B5563" }}>
                Enter the verification code that Clerk sent to <strong>{email}</strong>.
              </div>
              <label style={{ display: "grid", gap: "8px" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 800 }}>Verification Code</span>
                <input value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} inputMode="numeric" placeholder="123456" style={inputStyle} />
              </label>

              {error ? <div style={{ border: "2px solid #1A1A1A", borderRadius: "14px", backgroundColor: "#FEF2F2", color: "#991B1B", padding: "12px 14px", fontWeight: 600 }}>{error}</div> : null}

              <button type="submit" disabled={loading || !isLoaded} style={{ padding: "14px 18px", border: "2px solid #1A1A1A", borderRadius: "14px", backgroundColor: loading ? "#9CA3AF" : "#16A34A", color: "#FFFFFF", boxShadow: "5px 5px 0px #1A1A1A", fontWeight: 800, cursor: loading ? "not-allowed" : "pointer" }}>
                {loading ? "Verifying..." : "Verify and Enter Pravaha"}
              </button>
            </form>
          )}

          <p style={{ marginTop: "18px", marginBottom: 0, fontSize: "0.95rem", color: "#4B5563" }}>
            Already have an account? <Link href="/sign-in" style={{ color: "#4F46E5", fontWeight: 800 }}>Sign in</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
