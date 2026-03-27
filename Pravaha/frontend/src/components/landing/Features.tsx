"use client";

import {
  LuBrain,
  LuZap,
  LuFileText,
  LuPhone,
  LuMail,
  LuBarChart4,
} from "react-icons/lu";

const FEATURES = [
  {
    icon: LuBrain,
    title: "Role-Based AI",
    desc: "Different AI personas for reps, coaches, and admins - all powered by advanced LLMs.",
    color: "bg-[#EEF2FF]",
    iconColor: "text-nb-primary",
    shadow: "shadow-[4px_4px_0px_#6366F1]",
  },
  {
    icon: LuZap,
    title: "Real-Time Coaching",
    desc: "Live objection detection on calls with instant coaching tips pushed to your screen.",
    color: "bg-[#FFF0F5]",
    iconColor: "text-nb-pink",
    shadow: "shadow-[4px_4px_0px_#FF6B9D]",
  },
  {
    icon: LuFileText,
    title: "Smart Proposals",
    desc: "AI-generated proposals with buyer-facing chat widgets and engagement tracking.",
    color: "bg-[#F0FFF4]",
    iconColor: "text-nb-green",
    shadow: "shadow-[4px_4px_0px_#22C55E]",
  },
  {
    icon: LuPhone,
    title: "AI Agent Calls",
    desc: "Automated outbound calls with transcription. Summaries and recordings saved automatically.",
    color: "bg-[#FFF7F0]",
    iconColor: "text-nb-orange",
    shadow: "shadow-[4px_4px_0px_#FF6633]",
  },
  {
    icon: LuMail,
    title: "Mass Email",
    desc: "AI-crafted personalized emails sent at scale from your dashboard.",
    color: "bg-[#F9F0FF]",
    iconColor: "text-nb-purple",
    shadow: "shadow-[4px_4px_0px_#A855F7]",
  },
  {
    icon: LuBarChart4,
    title: "Sales Analytics",
    desc: "Pipeline health, conversion trends, and deal risks in one unified dashboard.",
    color: "bg-[#FFFBEB]",
    iconColor: "text-[#B45309]",
    shadow: "shadow-[4px_4px_0px_#FBBF24]",
  },
];

export function Features() {
  return (
    <section id="features" className="px-4 py-20 md:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        {/* Section header */}
        <div className="mb-16 flex flex-col items-center gap-4 md:flex-row md:items-end">
          <h2 className="text-center text-3xl font-extrabold text-nb-fg md:text-left md:text-4xl">
            Everything your team needs
          </h2>
          <div className="hidden h-1 flex-1 rounded-full bg-nb-border md:block" />
        </div>

        {/* Features grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <div
              key={feature.title}
              className={`group cursor-default rounded-2xl border-2 border-nb-border bg-nb-surface p-6 transition-all duration-200 hover:-translate-x-1 hover:-translate-y-2 ${feature.shadow}`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div
                className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-nb-border ${feature.color} ${feature.iconColor} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}
              >
                <feature.icon size={24} />
              </div>
              <h3 className="mb-2 text-lg font-bold text-nb-fg transition-colors group-hover:text-nb-primary">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-nb-fg-muted">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
