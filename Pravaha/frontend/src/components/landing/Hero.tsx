"use client";

import Link from "next/link";
import { LuArrowRight, LuPlay } from "react-icons/lu";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 py-20 md:px-6 md:py-32">
      {/* Decorative shapes */}
      <div className="pointer-events-none absolute right-[10%] top-20 h-20 w-20 rotate-12 rounded-2xl border-2 border-nb-border bg-nb-pink opacity-60 shadow-nb-md md:h-28 md:w-28" />
      <div className="pointer-events-none absolute right-[25%] top-40 h-12 w-12 rounded-full border-2 border-nb-border bg-nb-yellow opacity-70 shadow-nb-sm md:h-16 md:w-16" />
      <div className="pointer-events-none absolute bottom-20 left-[5%] h-14 w-14 -rotate-12 rounded-xl border-2 border-nb-border bg-nb-lavender opacity-60 shadow-nb-md md:h-20 md:w-20" />
      <div className="pointer-events-none absolute bottom-40 right-[5%] h-10 w-10 rotate-45 rounded-lg border-2 border-nb-border bg-nb-green opacity-50 shadow-nb-sm" />

      <div className="mx-auto max-w-5xl">
        {/* Announcement badge */}
        <div className="mb-8 flex justify-center md:justify-start">
          <div className="nb-badge nb-badge-primary">
            <span className="mr-1 inline-block h-2 w-2 animate-pulse rounded-full bg-nb-primary" />
            Now with AI Voice Coaching
          </div>
        </div>

        {/* Main headline */}
        <h1 className="text-balance text-center text-4xl font-extrabold leading-[1.1] tracking-tight text-nb-fg md:text-left md:text-6xl lg:text-7xl">
          Close more deals
          <br />
          <span className="text-nb-primary">with AI-powered</span>
          <br />
          sales automation
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-pretty text-center text-lg leading-relaxed text-nb-fg-muted md:mx-0 md:text-left md:text-xl">
          Role-based AI assistants, real-time call coaching, smart proposals, and complete pipeline analytics. All in one platform.
        </p>

        {/* CTA buttons */}
        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row md:justify-start">
          <Link
            href="/sign-up"
            className="nb-btn nb-btn-primary px-8 py-4 text-base"
          >
            Start for Free
            <LuArrowRight size={18} />
          </Link>
          <Link
            href="#demo"
            className="nb-btn nb-btn-yellow px-8 py-4 text-base"
          >
            <LuPlay size={18} />
            Watch Demo
          </Link>
        </div>

        {/* Social proof */}
        <div className="mt-16 flex flex-col items-center gap-6 md:flex-row md:items-start">
          <div className="flex -space-x-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-10 w-10 rounded-full border-2 border-nb-border bg-gradient-to-br from-nb-primary to-nb-pink shadow-nb-sm"
                style={{ zIndex: 6 - i }}
              />
            ))}
          </div>
          <div className="text-center md:text-left">
            <p className="text-sm font-bold text-nb-fg">Trusted by 2,000+ sales teams</p>
            <p className="text-sm text-nb-fg-muted">4.9/5 rating from 500+ reviews</p>
          </div>
        </div>
      </div>
    </section>
  );
}
