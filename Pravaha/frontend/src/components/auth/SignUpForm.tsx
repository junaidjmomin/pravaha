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
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create account";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="nb-grid-bg flex min-h-screen items-center justify-center p-5">
      <div className="relative w-full max-w-[460px] rounded-[20px] border-3 border-nb-border bg-nb-surface p-10 shadow-nb-xl">
        {/* Decorative shape */}
        <div className="absolute -right-4 -top-4 h-10 w-10 rotate-12 rounded-xl border-2 border-nb-border bg-nb-pink" />
        <div className="absolute -bottom-3 -left-3 h-8 w-8 -rotate-12 rounded-lg border-2 border-nb-border bg-nb-green" />

        {/* Header */}
        <div className="relative z-10 mb-8 flex flex-col items-center">
          <Link href="/" className="mb-6">
            <PravahaLogo size="lg" showText />
          </Link>
          <h1 className="mb-2 text-3xl font-extrabold text-nb-fg">Create Account</h1>
          <p className="text-nb-fg-muted">Join Pravaha and close deals faster</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="relative z-10 flex flex-col gap-5">
          <div>
            <label className="mb-2 block text-sm font-bold text-nb-fg">
              Username
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-nb-fg-muted">
                <LuUser size={18} />
              </div>
              <input
                type="text"
                placeholder="sales_ninja"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="nb-input pl-11 transition-all focus:-translate-x-0.5 focus:-translate-y-0.5 focus:shadow-[5px_5px_0px_#1A1A1A]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-nb-fg">
              Email Address
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-nb-fg-muted">
                <LuMail size={18} />
              </div>
              <input
                type="email"
                placeholder="you@company.com"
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
            className="nb-btn mt-2 justify-center border-2 border-nb-border bg-nb-fg py-4 text-base text-white shadow-nb-md hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-nb-sm disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? "Creating Account..." : "Sign Up"}
            {!isLoading && <LuArrowRight size={20} />}
          </button>
        </form>

        {/* Footer */}
        <div className="relative z-10 mt-8 text-center">
          <p className="text-nb-fg-muted">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="border-b-2 border-nb-fg font-bold text-nb-fg"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
