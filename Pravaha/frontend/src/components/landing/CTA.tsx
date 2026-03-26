"use client";

import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

export function CTA() {
  return (
    <section className="px-4 py-20 md:px-6 md:py-28">
      <div className="mx-auto max-w-4xl">
        <div className="relative overflow-hidden rounded-3xl border-3 border-nb-border bg-nb-primary p-10 shadow-nb-xl md:p-16">
          {/* Decorative shapes */}
          <div className="pointer-events-none absolute -top-6 right-16 h-20 w-20 rotate-12 rounded-xl border-2 border-nb-border bg-nb-yellow opacity-60" />
          <div className="pointer-events-none absolute -bottom-4 right-40 h-14 w-14 rounded-full border-2 border-nb-border bg-nb-pink opacity-50" />

          <div className="relative z-10 flex flex-col items-center gap-8 text-center md:flex-row md:justify-between md:text-left">
            <div>
              <h2 className="text-2xl font-extrabold text-white md:text-3xl">
                Ready to close more deals?
              </h2>
              <p className="mt-2 text-white/80">
                Start your AI-powered sales journey today. No credit card required.
              </p>
            </div>
            <Link
              href="/sign-up"
              className="nb-btn whitespace-nowrap bg-nb-surface px-8 py-4 text-base font-bold text-nb-primary"
            >
              Get Started Free
              <LuArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
