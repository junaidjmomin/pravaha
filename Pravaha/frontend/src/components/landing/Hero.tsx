"use client";

import Link from "next/link";
import { LuArrowRight, LuPlay, LuSparkles, LuPhone, LuFileText } from "react-icons/lu";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 py-20 md:px-6 md:py-32">
      {/* Decorative shapes with float animation */}
      <div className="pointer-events-none absolute right-[10%] top-20 hidden h-20 w-20 rotate-12 rounded-2xl border-2 border-nb-border bg-nb-pink opacity-60 shadow-nb-md animate-float md:block md:h-28 md:w-28" style={{"--rotation": "12deg"} as React.CSSProperties} />
      <div className="pointer-events-none absolute right-[25%] top-40 hidden h-12 w-12 rounded-full border-2 border-nb-border bg-nb-yellow opacity-70 shadow-nb-sm animate-float-slow md:block md:h-16 md:w-16" />
      <div className="pointer-events-none absolute bottom-40 left-[5%] hidden h-14 w-14 -rotate-12 rounded-xl border-2 border-nb-border bg-nb-lavender opacity-60 shadow-nb-md animate-float-delay md:block md:h-20 md:w-20" style={{"--rotation": "-12deg"} as React.CSSProperties} />
      <div className="pointer-events-none absolute bottom-20 right-[8%] hidden h-10 w-10 rotate-45 rounded-lg border-2 border-nb-border bg-nb-green opacity-50 shadow-nb-sm animate-float md:block" style={{"--rotation": "45deg"} as React.CSSProperties} />

      <div className="mx-auto max-w-5xl text-center">
        {/* Announcement badge */}
        <div className="mb-8 flex justify-center animate-fade-in">
          <div className="nb-badge nb-badge-primary nb-glow">
            <span className="mr-1 inline-block h-2 w-2 animate-pulse rounded-full bg-nb-primary" />
            Full-stack AI sales prototype
          </div>
        </div>

        {/* Main headline */}
        <h1 className="text-balance text-4xl font-extrabold leading-[1.1] tracking-tight text-nb-fg md:text-5xl lg:text-7xl animate-fade-in-delay-1">
          Close more deals
          <br />
          <span className="text-nb-primary font-[var(--font-abril-fatface)] italic">with AI-powered</span>
          <br />
          sales automation
        </h1>

        <p className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-relaxed text-nb-fg-muted md:text-xl animate-fade-in-delay-2">
          Role-based AI assistants, real-time call coaching, smart proposals, and complete pipeline analytics. All in one platform.
        </p>

        {/* CTA buttons */}
        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row animate-fade-in-delay-3">
          <Link
            href="/sign-up"
            className="nb-btn nb-btn-primary px-10 py-4 text-lg nb-glow"
          >
            Explore the Workspace
            <LuArrowRight size={20} />
          </Link>
          <Link
            href="#product-showcase"
            className="nb-btn nb-btn-yellow px-10 py-4 text-lg"
          >
            <LuPlay size={20} />
            Product Tour
          </Link>
        </div>

        {/* Feature pills */}
        <div className="mt-16 flex flex-wrap items-center justify-center gap-4">
          <div className="flex items-center gap-2 rounded-full border-2 border-nb-border bg-nb-surface px-4 py-2 shadow-nb-sm transition-transform hover:scale-105 hover:-translate-y-0.5">
            <LuSparkles size={16} className="text-nb-primary" />
            <span className="text-sm font-bold text-nb-fg">AI Coaching</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border-2 border-nb-border bg-nb-surface px-4 py-2 shadow-nb-sm transition-transform hover:scale-105 hover:-translate-y-0.5">
            <LuPhone size={16} className="text-nb-green" />
            <span className="text-sm font-bold text-nb-fg">Voice Calls</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border-2 border-nb-border bg-nb-surface px-4 py-2 shadow-nb-sm transition-transform hover:scale-105 hover:-translate-y-0.5">
            <LuFileText size={16} className="text-nb-pink" />
            <span className="text-sm font-bold text-nb-fg">Smart Proposals</span>
          </div>
        </div>

        {/* Project context */}
        <div className="mt-12 flex flex-col items-center justify-center gap-6 md:flex-row">
          <div className="text-center">
            <p className="text-sm font-bold text-nb-fg">Built with Next.js, FastAPI and Groq</p>
            <p className="text-sm text-nb-fg-muted">A working prototype connecting documents, conversations and follow-ups</p>
          </div>
        </div>
      </div>
    </section>
  );
}
