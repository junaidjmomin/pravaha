"use client";

import Link from "next/link";
import { LuArrowRight, LuPlay, LuUsers, LuSparkles, LuPhone, LuFileText } from "react-icons/lu";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 py-20 md:px-6 md:py-32">
      {/* Decorative shapes */}
      <div className="pointer-events-none absolute right-[10%] top-20 hidden h-20 w-20 rotate-12 rounded-2xl border-2 border-nb-border bg-nb-pink opacity-60 shadow-nb-md md:block md:h-28 md:w-28" />
      <div className="pointer-events-none absolute right-[25%] top-40 hidden h-12 w-12 rounded-full border-2 border-nb-border bg-nb-yellow opacity-70 shadow-nb-sm md:block md:h-16 md:w-16" />
      <div className="pointer-events-none absolute bottom-40 left-[5%] hidden h-14 w-14 -rotate-12 rounded-xl border-2 border-nb-border bg-nb-lavender opacity-60 shadow-nb-md md:block md:h-20 md:w-20" />
      <div className="pointer-events-none absolute bottom-20 right-[8%] hidden h-10 w-10 rotate-45 rounded-lg border-2 border-nb-border bg-nb-green opacity-50 shadow-nb-sm md:block" />

      <div className="mx-auto max-w-5xl text-center">
        {/* Announcement badge */}
        <div className="mb-8 flex justify-center">
          <div className="nb-badge nb-badge-primary">
            <span className="mr-1 inline-block h-2 w-2 animate-pulse rounded-full bg-nb-primary" />
            Now with AI Voice Coaching
          </div>
        </div>

        {/* Main headline */}
        <h1 className="text-balance text-4xl font-extrabold leading-[1.1] tracking-tight text-nb-fg md:text-5xl lg:text-7xl">
          Close more deals
          <br />
          <span className="text-nb-primary">with AI-powered</span>
          <br />
          sales automation
        </h1>

        <p className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-relaxed text-nb-fg-muted md:text-xl">
          Role-based AI assistants, real-time call coaching, smart proposals, and complete pipeline analytics. All in one platform.
        </p>

        {/* CTA buttons */}
        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/sign-up"
            className="nb-btn nb-btn-primary px-10 py-4 text-lg"
          >
            Start for Free
            <LuArrowRight size={20} />
          </Link>
          <Link
            href="#demo"
            className="nb-btn nb-btn-yellow px-10 py-4 text-lg"
          >
            <LuPlay size={20} />
            Watch Demo
          </Link>
        </div>

        {/* Feature pills */}
        <div className="mt-16 flex flex-wrap items-center justify-center gap-4">
          <div className="flex items-center gap-2 rounded-full border-2 border-nb-border bg-nb-surface px-4 py-2 shadow-nb-sm">
            <LuSparkles size={16} className="text-nb-primary" />
            <span className="text-sm font-bold text-nb-fg">AI Coaching</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border-2 border-nb-border bg-nb-surface px-4 py-2 shadow-nb-sm">
            <LuPhone size={16} className="text-nb-green" />
            <span className="text-sm font-bold text-nb-fg">Voice Calls</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border-2 border-nb-border bg-nb-surface px-4 py-2 shadow-nb-sm">
            <LuFileText size={16} className="text-nb-pink" />
            <span className="text-sm font-bold text-nb-fg">Smart Proposals</span>
          </div>
        </div>

        {/* Social proof */}
        <div className="mt-12 flex flex-col items-center justify-center gap-6 md:flex-row">
          <div className="flex -space-x-2">
            {["bg-nb-primary", "bg-nb-pink", "bg-nb-yellow", "bg-nb-green", "bg-nb-lavender"].map((color, i) => (
              <div
                key={i}
                className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-nb-border ${color} shadow-nb-sm`}
                style={{ zIndex: 6 - i }}
              >
                <LuUsers size={16} className="text-nb-fg" />
              </div>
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
