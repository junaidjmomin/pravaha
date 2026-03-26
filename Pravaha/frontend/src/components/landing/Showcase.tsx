"use client";

import Image from "next/image";
import { LuPhone, LuFileText, LuUsers } from "react-icons/lu";


const SHOWCASES = [
  {
    title: "Real-Time Call Coaching",
    desc: "Live objection detection with instant coaching tips pushed to your screen during sales calls.",
    icon: LuUsers,
    color: "bg-nb-lavender",
    span: "lg:col-span-2",
    image: "/images/feature-coaching.jpg",
  },
  {
    title: "AI Agent Calling",
    desc: "Automated outbound calls with real-time transcription, summaries, and recordings.",
    icon: LuPhone,
    color: "bg-[#E0F4FF]",
    span: "",
    image: "/images/feature-ai-calls.jpg",
  },
  {
    title: "Smart Proposal Builder",
    desc: "AI-generated proposals with buyer-facing chat widgets and engagement tracking.",
    icon: LuFileText,
    color: "bg-nb-surface",
    span: "lg:col-span-2",
    image: "/images/feature-proposals.jpg",
  },
];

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
          {SHOWCASES.map((item, index) => (
            <div
              key={item.title}
              className={`group overflow-hidden rounded-2xl border-3 border-nb-border ${item.color} shadow-nb-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-nb-xl ${item.span}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden border-b-3 border-nb-border">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
              
              {/* Content */}
              <div className="p-6">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-nb-border bg-nb-surface text-nb-primary shadow-nb-sm transition-transform group-hover:scale-110 group-hover:rotate-3">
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
