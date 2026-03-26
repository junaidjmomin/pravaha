"use client";

// Showcase component for landing page
import { LuPhone, LuFileText, LuUsers, LuMic, LuTrendingUp, LuCheck, LuTriangleAlert } from "react-icons/lu";

const SHOWCASES = [
  {
    title: "Real-Time Call Coaching",
    desc: "Live objection detection with instant coaching tips pushed to your screen during sales calls.",
    icon: LuUsers,
    color: "bg-nb-lavender",
    span: "lg:col-span-2",
    illustration: "coaching",
  },
  {
    title: "AI Agent Calling",
    desc: "Automated outbound calls with real-time transcription, summaries, and recordings.",
    icon: LuPhone,
    color: "bg-[#E0F4FF]",
    span: "",
    illustration: "calls",
  },
  {
    title: "Smart Proposal Builder",
    desc: "AI-generated proposals with buyer-facing chat widgets and engagement tracking.",
    icon: LuFileText,
    color: "bg-nb-surface",
    span: "lg:col-span-2",
    illustration: "proposals",
  },
];

function CoachingIllustration() {
  return (
    <div className="flex h-full items-center justify-center gap-4 p-4">
      {/* Call UI */}
      <div className="flex-1 rounded-xl border-2 border-nb-border bg-nb-surface p-3 shadow-nb-sm">
        <div className="mb-2 flex items-center gap-2">
          <div className="h-8 w-8 rounded-full border-2 border-nb-border bg-nb-green" />
          <div>
            <p className="text-xs font-bold text-nb-fg">Active Call</p>
            <p className="text-[10px] text-nb-fg-muted">John Smith - Acme Corp</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LuMic size={14} className="text-nb-primary" />
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-nb-bg">
            <div className="h-full w-3/4 animate-pulse rounded-full bg-nb-primary" />
          </div>
        </div>
      </div>
      {/* Coaching tip */}
      <div className="w-36 rounded-xl border-2 border-nb-border bg-nb-yellow p-3 shadow-nb-sm">
        <div className="mb-1 flex items-center gap-1">
          <LuTriangleAlert size={12} className="text-nb-fg" />
          <span className="text-[10px] font-bold text-nb-fg">Objection Detected</span>
        </div>
        <p className="text-[10px] text-nb-fg">&quot;Too expensive&quot;</p>
        <div className="mt-2 rounded-lg border border-nb-border bg-nb-surface p-1.5">
          <p className="text-[9px] text-nb-fg-muted">Try: &quot;Let me show you the ROI...&quot;</p>
        </div>
      </div>
    </div>
  );
}

function CallsIllustration() {
  return (
    <div className="flex h-full flex-col items-center justify-center p-4">
      <div className="w-full max-w-[180px] rounded-xl border-2 border-nb-border bg-nb-surface p-3 shadow-nb-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-nb-fg">AI Agent</span>
          <span className="rounded-full bg-nb-green px-2 py-0.5 text-[10px] font-bold text-nb-fg">Live</span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <LuPhone size={12} className="text-nb-primary" />
            <div className="h-1.5 flex-1 rounded-full bg-nb-bg">
              <div className="h-full w-2/3 rounded-full bg-nb-primary" />
            </div>
          </div>
          <div className="rounded-lg border border-nb-border bg-nb-bg p-1.5">
            <p className="text-[9px] text-nb-fg-muted">Transcribing...</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProposalsIllustration() {
  return (
    <div className="flex h-full items-center justify-center gap-3 p-4">
      {/* Proposal doc */}
      <div className="flex-1 rounded-xl border-2 border-nb-border bg-nb-bg p-3 shadow-nb-sm">
        <div className="mb-2 flex items-center gap-2">
          <LuFileText size={14} className="text-nb-primary" />
          <span className="text-xs font-bold text-nb-fg">AI Proposal</span>
        </div>
        <div className="space-y-1.5">
          <div className="h-2 w-full rounded bg-nb-border" />
          <div className="h-2 w-3/4 rounded bg-nb-border" />
          <div className="h-2 w-5/6 rounded bg-nb-border" />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <LuCheck size={12} className="text-nb-green" />
          <span className="text-[10px] text-nb-green">Generated</span>
        </div>
      </div>
      {/* Engagement stats */}
      <div className="w-28 rounded-xl border-2 border-nb-border bg-nb-pink p-3 shadow-nb-sm">
        <div className="mb-2 flex items-center gap-1">
          <LuTrendingUp size={12} className="text-nb-fg" />
          <span className="text-[10px] font-bold text-nb-fg">Engagement</span>
        </div>
        <p className="text-lg font-bold text-nb-fg">87%</p>
        <p className="text-[9px] text-nb-fg-muted">viewed sections</p>
      </div>
    </div>
  );
}

export function Showcase() {
  return (
    <section className="px-4 py-20 md:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        {/* Section header */}
        <div className="mb-16 text-center">
          <div className="nb-badge nb-badge-pink mx-auto mb-4">
            Product Showcase
          </div>
          <h2 className="text-3xl font-extrabold text-nb-fg md:text-4xl">
            See Pravaha in action
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-nb-fg-muted">
            Powerful features designed to help your sales team close more deals, faster.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {SHOWCASES.map((item) => (
            <div
              key={item.title}
              className={`group overflow-hidden rounded-2xl border-3 border-nb-border ${item.color} shadow-nb-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-nb-xl ${item.span}`}
            >
              {/* Illustration */}
              <div className="relative h-40 overflow-hidden border-b-3 border-nb-border bg-nb-bg/50">
                {item.illustration === "coaching" && <CoachingIllustration />}
                {item.illustration === "calls" && <CallsIllustration />}
                {item.illustration === "proposals" && <ProposalsIllustration />}
              </div>
              
              {/* Content */}
              <div className="p-6">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-nb-border bg-nb-surface text-nb-primary shadow-nb-sm">
                    <item.icon size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-nb-fg">{item.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-nb-fg-muted">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
