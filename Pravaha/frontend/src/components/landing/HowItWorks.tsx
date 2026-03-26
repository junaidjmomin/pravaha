"use client";

import { LuUser, LuMessageSquare, LuTrendingUp } from "react-icons/lu";

const STEPS = [
  {
    step: "01",
    icon: LuUser,
    title: "Connect your team",
    desc: "Add your sales reps, managers, and admins. Each role gets AI tailored to their needs.",
    color: "bg-nb-primary",
  },
  {
    step: "02",
    icon: LuMessageSquare,
    title: "Let AI assist",
    desc: "Get real-time coaching on calls, auto-generated proposals, and smart email campaigns.",
    color: "bg-nb-pink",
  },
  {
    step: "03",
    icon: LuTrendingUp,
    title: "Close more deals",
    desc: "Track engagement, spot risks early, and let AI guide your team to quota.",
    color: "bg-nb-green",
  },
];

export function HowItWorks() {
  return (
    <section className="px-4 py-20 md:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-extrabold text-nb-fg md:text-4xl">
            How it works
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-nb-fg-muted">
            Get your team up and running in minutes, not months
          </p>
        </div>

        <div className="relative">
          {/* Connector lines - behind the cards */}
          <div className="absolute left-0 right-0 top-12 hidden h-0.5 bg-nb-border md:block" style={{ marginLeft: '16.67%', marginRight: '16.67%' }} />
          
          <div className="grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={i} className="relative flex flex-col items-center text-center px-4">
                <div className="relative">
                  <div
                    className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-nb-border ${step.color} text-white shadow-nb-md`}
                  >
                    <step.icon size={36} />
                  </div>
                  <div className="absolute -top-2 -right-2 z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 border-nb-border bg-nb-surface text-xs font-bold text-nb-fg shadow-nb-sm">
                    {step.step}
                  </div>
                </div>
                <h3 className="mt-6 text-xl font-bold text-nb-fg">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-nb-fg-muted">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
