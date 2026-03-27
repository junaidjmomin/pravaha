"use client";

import { LuQuote } from "react-icons/lu";

const TESTIMONIALS = [
  {
    quote: "Pravaha transformed how our team handles objections. The real-time coaching is like having a sales mentor on every call.",
    name: "Sarah Chen",
    role: "VP of Sales, TechFlow",
    color: "shadow-[4px_4px_0px_#6366F1]",
  },
  {
    quote: "We cut our proposal creation time by 80%. The AI-generated proposals are so good, clients think we spent days on them.",
    name: "Marcus Johnson",
    role: "Sales Director, ScaleUp Inc",
    color: "shadow-[4px_4px_0px_#FF6B9D]",
  },
  {
    quote: "The pipeline analytics alone paid for the subscription. We caught three at-risk deals that would have slipped through.",
    name: "Emily Rodriguez",
    role: "CRO, DataDriven Co",
    color: "shadow-[4px_4px_0px_#22C55E]",
  },
];

export function Testimonials() {
  return (
    <section className="border-y-2 border-nb-border bg-[#F5F5F0] px-4 py-20 md:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-extrabold text-nb-fg md:text-4xl">
            Loved by sales teams
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={i}
              className={`rounded-2xl border-2 border-nb-border bg-nb-surface p-6 ${t.color} transition-all duration-300 hover:-translate-y-2 hover:rotate-1`}
            >
              <LuQuote className="mb-4 text-nb-primary transition-transform group-hover:scale-110" size={28} />
              <p className="mb-6 text-sm leading-relaxed text-nb-fg">
                &quot;{t.quote}&quot;
              </p>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full border-2 border-nb-border bg-gradient-to-br from-nb-primary to-nb-pink transition-transform hover:scale-110" />
                <div>
                  <div className="text-sm font-bold text-nb-fg">{t.name}</div>
                  <div className="text-xs text-nb-fg-muted">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
