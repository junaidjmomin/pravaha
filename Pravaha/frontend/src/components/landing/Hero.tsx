"use client";

import Link from "next/link";
import { LuArrowRight, LuPlay, LuBrain, LuTrendingUp, LuMessageSquare, LuUsers, LuZap, LuTarget } from "react-icons/lu";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 py-16 md:px-6 md:py-24">
      {/* Decorative shapes */}
      <div className="pointer-events-none absolute right-[10%] top-20 hidden h-20 w-20 rotate-12 rounded-2xl border-2 border-nb-border bg-nb-pink opacity-60 shadow-nb-md md:block md:h-28 md:w-28" />
      <div className="pointer-events-none absolute right-[25%] top-40 hidden h-12 w-12 rounded-full border-2 border-nb-border bg-nb-yellow opacity-70 shadow-nb-sm md:block md:h-16 md:w-16" />
      <div className="pointer-events-none absolute bottom-40 left-[5%] hidden h-14 w-14 -rotate-12 rounded-xl border-2 border-nb-border bg-nb-lavender opacity-60 shadow-nb-md md:block md:h-20 md:w-20" />
      <div className="pointer-events-none absolute bottom-60 right-[5%] hidden h-10 w-10 rotate-45 rounded-lg border-2 border-nb-border bg-nb-green opacity-50 shadow-nb-sm md:block" />

      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left side - Copy */}
          <div>
            {/* Announcement badge */}
            <div className="mb-8 flex justify-center md:justify-start">
              <div className="nb-badge nb-badge-primary">
                <span className="mr-1 inline-block h-2 w-2 animate-pulse rounded-full bg-nb-primary" />
                Now with AI Voice Coaching
              </div>
            </div>

            {/* Main headline */}
            <h1 className="text-balance text-center text-4xl font-extrabold leading-[1.1] tracking-tight text-nb-fg md:text-left md:text-5xl lg:text-6xl">
              Close more deals
              <br />
              <span className="text-nb-primary">with AI-powered</span>
              <br />
              sales automation
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-pretty text-center text-lg leading-relaxed text-nb-fg-muted md:mx-0 md:text-left">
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
            <div className="mt-12 flex flex-col items-center gap-6 md:flex-row md:items-center">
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

          {/* Right side - Illustrated Dashboard */}
          <div className="relative">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              {/* Main dashboard illustration */}
              <div className="relative overflow-hidden rounded-2xl border-3 border-nb-border bg-nb-surface p-6 shadow-nb-xl">
                {/* Dashboard header */}
                <div className="mb-4 flex items-center justify-between border-b-2 border-nb-border pb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-nb-border bg-nb-primary shadow-nb-sm">
                      <LuBrain size={16} className="text-white" />
                    </div>
                    <span className="font-bold text-nb-fg">Pravaha AI</span>
                  </div>
                  <div className="flex gap-2">
                    <div className="h-3 w-3 rounded-full border border-nb-border bg-nb-pink" />
                    <div className="h-3 w-3 rounded-full border border-nb-border bg-nb-yellow" />
                    <div className="h-3 w-3 rounded-full border border-nb-border bg-nb-green" />
                  </div>
                </div>

                {/* Dashboard content grid */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Stat card 1 */}
                  <div className="rounded-xl border-2 border-nb-border bg-nb-bg p-3 shadow-nb-sm">
                    <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-nb-green">
                      <LuTrendingUp size={16} className="text-nb-fg" />
                    </div>
                    <p className="text-xs text-nb-fg-muted">Close Rate</p>
                    <p className="text-xl font-bold text-nb-fg">+32%</p>
                  </div>

                  {/* Stat card 2 */}
                  <div className="rounded-xl border-2 border-nb-border bg-nb-bg p-3 shadow-nb-sm">
                    <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-nb-pink">
                      <LuMessageSquare size={16} className="text-nb-fg" />
                    </div>
                    <p className="text-xs text-nb-fg-muted">AI Calls</p>
                    <p className="text-xl font-bold text-nb-fg">1,247</p>
                  </div>

                  {/* Chart placeholder */}
                  <div className="col-span-2 rounded-xl border-2 border-nb-border bg-nb-bg p-3 shadow-nb-sm">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-nb-fg">Pipeline</span>
                      <span className="text-xs text-nb-green">+18%</span>
                    </div>
                    <div className="flex items-end gap-1">
                      {[40, 65, 45, 80, 55, 90, 70, 85].map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t border border-nb-border bg-nb-primary"
                          style={{ height: `${h}px` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating feature badges */}
              <div className="absolute -left-4 top-8 rounded-xl border-2 border-nb-border bg-nb-surface px-4 py-2 shadow-nb-md md:-left-8">
                <div className="flex items-center gap-2">
                  <LuZap size={14} className="text-nb-yellow" />
                  <span className="text-sm font-bold text-nb-fg">Real-time AI</span>
                </div>
              </div>
              
              <div className="absolute -bottom-4 -right-4 rounded-xl border-2 border-nb-border bg-nb-pink px-4 py-2 shadow-nb-md md:-right-8">
                <div className="flex items-center gap-2">
                  <LuTarget size={14} className="text-nb-fg" />
                  <span className="text-sm font-bold text-nb-fg">AI Insights Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
