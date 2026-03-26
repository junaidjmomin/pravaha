"use client";

import Link from "next/link";
import { useState } from "react";
import { LuMenu, LuX } from "react-icons/lu";
import { PravahaLogo } from "@/components/PravahaLogo";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b-2 border-nb-border bg-nb-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center">
          <PravahaLogo size="sm" showText />
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="#features"
            className="px-4 py-2 text-sm font-bold text-nb-fg transition-colors hover:text-nb-primary"
          >
            Features
          </Link>
          <Link
            href="/pricing"
            className="px-4 py-2 text-sm font-bold text-nb-fg transition-colors hover:text-nb-primary"
          >
            Pricing
          </Link>
          <Link
            href="/sign-in"
            className="nb-btn nb-btn-secondary ml-2"
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="nb-btn nb-btn-primary"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="nb-btn nb-btn-secondary p-2 md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <LuX size={20} /> : <LuMenu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t-2 border-nb-border bg-nb-surface p-4 md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="#features"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-4 py-3 text-sm font-bold text-nb-fg transition-colors hover:bg-nb-bg"
            >
              Features
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-4 py-3 text-sm font-bold text-nb-fg transition-colors hover:bg-nb-bg"
            >
              Pricing
            </Link>
            <div className="mt-2 flex flex-col gap-2">
              <Link href="/sign-in" className="nb-btn nb-btn-secondary w-full justify-center">
                Sign In
              </Link>
              <Link href="/sign-up" className="nb-btn nb-btn-primary w-full justify-center">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
