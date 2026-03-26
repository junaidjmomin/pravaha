"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getPostLoginRoute, registerAndSignIn } from "@/lib/auth-client";
import toast from "react-hot-toast";
import { LuArrowRight, LuLock, LuMail, LuUser } from "react-icons/lu";
import { PravahaLogo } from "@/components/PravahaLogo";

export default function SignUpForm({ nextPath }: { nextPath: string | null }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setIsLoading(true);
      const { role } = await registerAndSignIn({ username, email, password });
      toast.success("Account created successfully!");
      router.push(await getPostLoginRoute(role, nextPath));
    } catch (err: any) {
      toast.error(err.message || "Failed to create account");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#FAFAF5",
        backgroundImage:
          "linear-gradient(#E5E5DD 1px, transparent 1px), linear-gradient(90deg, #E5E5DD 1px, transparent 1px)",
        backgroundSize: "24px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          backgroundColor: "#FFFFFF",
          border: "3px solid #1A1A1A",
          borderRadius: "20px",
          boxShadow: "8px 8px 0px #1A1A1A",
          width: "100%",
          maxWidth: "460px",
          padding: "40px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-15px",
            right: "-15px",
            width: "40px",
            height: "40px",
            backgroundColor: "#FF6B9D",
            border: "2px solid #1A1A1A",
            borderRadius: "10px",
            transform: "rotate(12deg)",
            zIndex: 0,
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: "30px",
            position: "relative",
            zIndex: 1,
          }}
        >
          <Link href="/" style={{ textDecoration: "none", marginBottom: "24px" }}>
            <PravahaLogo size="lg" showText={true} />
          </Link>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "#1A1A1A", margin: "0 0 8px 0" }}>
            Create Account
          </h1>
          <p style={{ color: "#6B7280", margin: 0, fontSize: "0.95rem" }}>
            Join Pravaha and close deals faster
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "20px", position: "relative", zIndex: 1 }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontWeight: 800,
                color: "#1A1A1A",
                marginBottom: "8px",
                fontSize: "0.875rem",
              }}
            >
              Username
            </label>
            <div style={{ position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  left: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#6B7280",
                  display: "flex",
                }}
              >
                <LuUser size={18} />
              </div>
              <input
                type="text"
                placeholder="sales_ninja"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{
                  width: "100%",
                  padding: "14px 14px 14px 42px",
                  fontSize: "1rem",
                  backgroundColor: "#FAFAF5",
                  border: "2px solid #1A1A1A",
                  borderRadius: "12px",
                  boxShadow: "3px 3px 0px #1A1A1A",
                  color: "#1A1A1A",
                  outline: "none",
                  transition: "all 0.1s",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.boxShadow = "5px 5px 0px #1A1A1A";
                  e.currentTarget.style.transform = "translate(-2px, -2px)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.boxShadow = "3px 3px 0px #1A1A1A";
                  e.currentTarget.style.transform = "translate(0, 0)";
                }}
              />
            </div>
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontWeight: 800,
                color: "#1A1A1A",
                marginBottom: "8px",
                fontSize: "0.875rem",
              }}
            >
              Email Address
            </label>
            <div style={{ position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  left: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#6B7280",
                  display: "flex",
                }}
              >
                <LuMail size={18} />
              </div>
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: "100%",
                  padding: "14px 14px 14px 42px",
                  fontSize: "1rem",
                  backgroundColor: "#FAFAF5",
                  border: "2px solid #1A1A1A",
                  borderRadius: "12px",
                  boxShadow: "3px 3px 0px #1A1A1A",
                  color: "#1A1A1A",
                  outline: "none",
                  transition: "all 0.1s",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.boxShadow = "5px 5px 0px #1A1A1A";
                  e.currentTarget.style.transform = "translate(-2px, -2px)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.boxShadow = "3px 3px 0px #1A1A1A";
                  e.currentTarget.style.transform = "translate(0, 0)";
                }}
              />
            </div>
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontWeight: 800,
                color: "#1A1A1A",
                marginBottom: "8px",
                fontSize: "0.875rem",
              }}
            >
              Password
            </label>
            <div style={{ position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  left: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#6B7280",
                  display: "flex",
                }}
              >
                <LuLock size={18} />
              </div>
              <input
                type="password"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: "100%",
                  padding: "14px 14px 14px 42px",
                  fontSize: "1rem",
                  backgroundColor: "#FAFAF5",
                  border: "2px solid #1A1A1A",
                  borderRadius: "12px",
                  boxShadow: "3px 3px 0px #1A1A1A",
                  color: "#1A1A1A",
                  outline: "none",
                  transition: "all 0.1s",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.boxShadow = "5px 5px 0px #1A1A1A";
                  e.currentTarget.style.transform = "translate(-2px, -2px)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.boxShadow = "3px 3px 0px #1A1A1A";
                  e.currentTarget.style.transform = "translate(0, 0)";
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              marginTop: "10px",
              padding: "14px 24px",
              backgroundColor: "#1A1A1A",
              color: "#FFFFFF",
              border: "2px solid #1A1A1A",
              borderRadius: "12px",
              fontWeight: 800,
              fontSize: "1.05rem",
              boxShadow: "4px 4px 0px #1A1A1A",
              cursor: isLoading ? "not-allowed" : "pointer",
              transition: "all 0.1s",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              opacity: isLoading ? 0.8 : 1,
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.currentTarget.style.transform = "translate(-2px, -2px)";
                e.currentTarget.style.boxShadow = "6px 6px 0px #1A1A1A";
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.currentTarget.style.transform = "translate(0, 0)";
                e.currentTarget.style.boxShadow = "4px 4px 0px #1A1A1A";
              }
            }}
            onMouseDown={(e) => {
              if (!isLoading) {
                e.currentTarget.style.transform = "translate(2px, 2px)";
                e.currentTarget.style.boxShadow = "0px 0px 0px #1A1A1A";
              }
            }}
            onMouseUp={(e) => {
              if (!isLoading) {
                e.currentTarget.style.transform = "translate(-2px, -2px)";
                e.currentTarget.style.boxShadow = "6px 6px 0px #1A1A1A";
              }
            }}
          >
            {isLoading ? "Creating Account..." : "Sign Up"}
            {!isLoading && <LuArrowRight size={20} />}
          </button>
        </form>

        <div style={{ marginTop: "32px", textAlign: "center", position: "relative", zIndex: 1 }}>
          <p style={{ color: "#6B7280", fontSize: "0.95rem", margin: 0, fontWeight: 500 }}>
            Already have an account?{" "}
            <Link
              href="/sign-in"
              style={{ color: "#1A1A1A", fontWeight: 800, textDecoration: "none", borderBottom: "2px solid #1A1A1A" }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
