"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getPostLoginRoute, signInWithCredentials } from "@/lib/auth-client";
import toast from "react-hot-toast";
import { LuArrowRight, LuLock, LuMail } from "react-icons/lu";
import { PravahaLogo } from "@/components/PravahaLogo";

export default function SignInForm({ nextPath }: { nextPath: string | null }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setIsLoading(true);
      const { role } = await signInWithCredentials(email, password);
      toast.success("Welcome back!");
      router.push(await getPostLoginRoute(role, nextPath));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Invalid credentials";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="nb-grid-bg flex min-h-screen items-center justify-center p-5">
      <div className="relative w-full max-w-[460px] rounded-[20px] border-3 border-nb-border bg-nb-surface p-10 shadow-nb-xl">
        {/* Decorative shape */}
        <div className="absolute -left-4 -top-4 h-10 w-10 -rotate-12 rounded-xl border-2 border-nb-border bg-nb-yellow" />
        <div className="absolute -bottom-3 -right-3 h-8 w-8 rotate-12 rounded-lg border-2 border-nb-border bg-nb-pink" />

        {/* Header */}
        <div className="relative z-10 mb-8 flex flex-col items-center">
          <Link href="/" className="mb-6">
            <PravahaLogo size="lg" showText />
          </Link>
          <h1 className="mb-2 text-3xl font-extrabold text-nb-fg">Welcome Back</h1>
          <p className="text-nb-fg-muted">Sign in to continue to Pravaha</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="relative z-10 flex flex-col gap-5">
          <div>
            <label className="mb-2 block text-sm font-bold text-nb-fg">
              Username or Email
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-nb-fg-muted">
                <LuMail size={18} />
              </div>
              <input
                type="text"
                placeholder="username or you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="nb-input pl-11 transition-all focus:-translate-x-0.5 focus:-translate-y-0.5 focus:shadow-[5px_5px_0px_#1A1A1A]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-nb-fg">
              Password
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-nb-fg-muted">
                <LuLock size={18} />
              </div>
              <input
                type="password"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="nb-input pl-11 transition-all focus:-translate-x-0.5 focus:-translate-y-0.5 focus:shadow-[5px_5px_0px_#1A1A1A]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="nb-btn nb-btn-primary mt-2 justify-center py-4 text-base disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? "Signing in..." : "Sign In"}
            {!isLoading && <LuArrowRight size={20} />}
          </button>
        </form>

        {/* Footer */}
        <div className="relative z-10 mt-8 text-center">
          <p className="text-nb-fg-muted">
            Don&apos;t have an account?{" "}
            <Link
              href="/sign-up"
              className="border-b-2 border-nb-primary font-bold text-nb-primary"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
