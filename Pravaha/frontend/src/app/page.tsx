"use client";

import Link from "next/link";
import Image from "next/image";
import {
  LuArrowRight,
  LuBarChart3,
  LuBrain,
  LuFileText,
  LuMail,
  LuPhone,
  LuZap,
} from "react-icons/lu";
import { PravahaLogo } from "@/components/PravahaLogo";

const FEATURES = [
  {
    icon: <LuBrain size={22} />,
    title: "Role-Based AI",
    desc: "Different AI personas for reps, coaches, and admins - all powered by Groq Llama3.",
    color: "#6366F1",
    bg: "#EEF2FF",
    image: "/images/feature-coaching.jpg",
  },
  {
    icon: <LuZap size={22} />,
    title: "Real-Time Coaching",
    desc: "Live objection detection on calls via VAPI webhooks and WebSocket push to the rep screen.",
    color: "#FF6B9D",
    bg: "#FFF0F5",
    image: "/images/feature-coaching.jpg",
  },
  {
    icon: <LuFileText size={22} />,
    title: "Smart Proposals",
    desc: "AI-generated proposals with a buyer-facing chat widget and engagement tracking.",
    color: "#22C55E",
    bg: "#F0FFF4",
    image: "/images/feature-proposals.jpg",
  },
  {
    icon: <LuPhone size={22} />,
    title: "AI Agent Calls",
    desc: "Automated outbound calls with VAPI and Twilio. Summaries and recordings are saved automatically.",
    color: "#FF6633",
    bg: "#FFF7F0",
    image: "/images/feature-ai-calls.jpg",
  },
  {
    icon: <LuMail size={22} />,
    title: "Mass Mail",
    desc: "AI-crafted personalized emails sent via SMTP at scale from the dashboard.",
    color: "#A855F7",
    bg: "#F9F0FF",
    image: "/images/feature-proposals.jpg",
  },
  {
    icon: <LuBarChart3 size={22} />,
    title: "Sales Analytics",
    desc: "Pipeline health, conversion trends, and deal risks in one dashboard.",
    color: "#FBBF24",
    bg: "#FFFBEB",
    image: "/images/hero-dashboard.jpg",
  },
];

const TICKER_ITEMS = [
  "FASTER LEAD RESPONSE",
  "LIVE CALL COACHING",
  "SMART PROPOSALS IN MINUTES",
  "PERSONALIZED BULK OUTREACH",
  "ROLE-BASED AI ASSISTANTS",
  "PIPELINE RISK ALERTS",
  "BUYER ENGAGEMENT TRACKING",
  "SINGLE SALES WORKSPACE",
];

const TRUSTED_COMPANIES = [
  { name: "TechCorp", logo: "/images/company-logo-1.jpg" },
  { name: "DataFlow", logo: "/images/company-logo-2.jpg" },
  { name: "CloudSync", logo: "/images/company-logo-3.jpg" },
  { name: "Innovate", logo: "/images/company-logo-4.jpg" },
  { name: "ScaleUp", logo: "/images/company-logo-5.jpg" },
];

export default function LandingPage() {
  return (
    <main
      style={{
        backgroundColor: "#FAFAF5",
        backgroundImage: "linear-gradient(#E5E5DD 1px, transparent 1px), linear-gradient(90deg, #E5E5DD 1px, transparent 1px)",
        backgroundSize: "24px 24px",
        minHeight: "100vh",
        color: "#1A1A1A",
      }}
    >
      <nav
        style={{
          borderBottom: "2px solid #1A1A1A",
          backgroundColor: "#FFFFFF",
          padding: "0 40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "64px",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", textDecoration: "none", cursor: "pointer" }}>
          <PravahaLogo size="sm" showText={true} />
        </Link>
        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <Link href="/pricing" style={{ padding: "8px 14px", color: "#1A1A1A", fontWeight: 800, fontSize: "0.875rem", textDecoration: "none" }}>
            Pricing
          </Link>
          <Link href="/sign-in" style={{ padding: "8px 18px", backgroundColor: "#FFFFFF", color: "#1A1A1A", border: "2px solid #1A1A1A", borderRadius: "10px", fontWeight: 700, fontSize: "0.875rem", textDecoration: "none", boxShadow: "3px 3px 0px #1A1A1A", transition: "all 0.1s" }}>
            Sign In
          </Link>
          <Link href="/sign-up" style={{ padding: "8px 18px", backgroundColor: "#6366F1", color: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "10px", fontWeight: 700, fontSize: "0.875rem", textDecoration: "none", boxShadow: "3px 3px 0px #1A1A1A", transition: "all 0.1s" }}>
            Get Started -&gt;
          </Link>
        </div>
      </nav>

      <section style={{ padding: "80px 40px 60px", maxWidth: "1100px", margin: "0 auto", position: "relative" }}>
        <div style={{ position: "absolute", top: "60px", right: "40px", width: "80px", height: "80px", backgroundColor: "#FF6B9D", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", transform: "rotate(12deg)", opacity: 0.8 }} />
        <div style={{ position: "absolute", top: "160px", right: "160px", width: "50px", height: "50px", backgroundColor: "#FBBF24", border: "2px solid #1A1A1A", borderRadius: "50%", boxShadow: "3px 3px 0px #1A1A1A", opacity: 0.8 }} />
        <div style={{ position: "absolute", bottom: "20px", left: "10px", width: "60px", height: "60px", backgroundColor: "#C4B5FD", border: "2px solid #1A1A1A", borderRadius: "10px", boxShadow: "4px 4px 0px #1A1A1A", transform: "rotate(-8deg)", opacity: 0.8 }} />

        <h1 style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontWeight: 800, color: "#1A1A1A", lineHeight: 1.05, letterSpacing: "-0.02em", marginBottom: "20px", maxWidth: "800px" }}>
          Close More Deals
          <br />
          <span style={{ color: "#6366F1" }}>with AI Sales</span>
          <br />
          Automation
        </h1>

        <p style={{ fontSize: "1.125rem", color: "#6B7280", maxWidth: "560px", lineHeight: 1.6, marginBottom: "36px" }}>
          Pravaha is an AI-powered sales platform with role-based AI assistants, real-time coaching during calls, smart proposals, and full pipeline analytics.
        </p>

        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
          <Link href="/sign-up" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "14px 28px", backgroundColor: "#6366F1", color: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "12px", fontWeight: 800, fontSize: "1rem", textDecoration: "none", boxShadow: "5px 5px 0px #1A1A1A", transition: "all 0.1s" }}>
            Start for Free <LuArrowRight size={18} />
          </Link>
          <Link href="/pricing" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "14px 28px", backgroundColor: "#FDE68A", color: "#1A1A1A", border: "2px solid #1A1A1A", borderRadius: "12px", fontWeight: 800, fontSize: "1rem", textDecoration: "none", boxShadow: "5px 5px 0px #1A1A1A", transition: "all 0.1s" }}>
            View Pricing
          </Link>
          <Link href="/sign-in" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "14px 28px", backgroundColor: "#FFFFFF", color: "#1A1A1A", border: "2px solid #1A1A1A", borderRadius: "12px", fontWeight: 700, fontSize: "1rem", textDecoration: "none", boxShadow: "5px 5px 0px #1A1A1A", transition: "all 0.1s" }}>
            View Dashboard
          </Link>
        </div>
      </section>

      <section style={{ padding: "40px 40px 60px", maxWidth: "1100px", margin: "0 auto" }}>
        <p style={{ textAlign: "center", fontSize: "0.8rem", fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: "28px" }}>
          Trusted by innovative sales teams
        </p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "48px", flexWrap: "wrap", opacity: 0.8 }}>
          {TRUSTED_COMPANIES.map((company) => (
            <div key={company.name} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Image
                src={company.logo}
                alt={`${company.name} logo`}
                width={140}
                height={60}
                style={{ height: "56px", width: "auto", objectFit: "contain", filter: "grayscale(100%)", transition: "filter 0.2s ease" }}
                onMouseEnter={(event) => {
                  (event.currentTarget as HTMLImageElement).style.filter = "grayscale(0%)";
                }}
                onMouseLeave={(event) => {
                  (event.currentTarget as HTMLImageElement).style.filter = "grayscale(100%)";
                }}
              />
            </div>
          ))}
        </div>
      </section>

      <div style={{ backgroundColor: "#6366F1", borderTop: "2px solid #1A1A1A", borderBottom: "2px solid #1A1A1A", padding: "12px 0", overflow: "hidden", whiteSpace: "nowrap" }}>
        <div style={{ display: "inline-flex", gap: "48px", animation: "ticker 20s linear infinite" }}>
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, index) => (
            <span key={index} style={{ fontSize: "0.875rem", fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.05em" }}>
              + {item}
            </span>
          ))}
        </div>
      </div>

      <section style={{ padding: "80px 40px", maxWidth: "1100px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "48px" }}>
          <h2 style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 800, color: "#1A1A1A", margin: 0 }}>Everything Your Team Needs</h2>
          <div style={{ height: "4px", flex: 1, backgroundColor: "#1A1A1A", borderRadius: "2px", maxWidth: "200px" }} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "24px" }}>
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "18px", boxShadow: "6px 6px 0px #1A1A1A", overflow: "hidden", transition: "all 0.15s ease-out", cursor: "default" }}
              onMouseEnter={(event) => {
                (event.currentTarget as HTMLElement).style.transform = "translate(-3px,-3px)";
                (event.currentTarget as HTMLElement).style.boxShadow = "9px 9px 0px #1A1A1A";
              }}
              onMouseLeave={(event) => {
                (event.currentTarget as HTMLElement).style.transform = "translate(0,0)";
                (event.currentTarget as HTMLElement).style.boxShadow = "6px 6px 0px #1A1A1A";
              }}
            >
              <div style={{ position: "relative", height: "160px", overflow: "hidden", borderBottom: "2px solid #1A1A1A" }}>
                <Image
                  src={feature.image}
                  alt={feature.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 340px"
                  style={{ objectFit: "cover" }}
                />
                <div style={{ position: "absolute", top: "12px", left: "12px", width: "44px", height: "44px", backgroundColor: feature.bg, border: "2px solid #1A1A1A", borderRadius: "12px", boxShadow: "3px 3px 0px rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: feature.color }}>
                  {feature.icon}
                </div>
              </div>
              <div style={{ padding: "20px" }}>
                <h3 style={{ fontWeight: 800, fontSize: "1.15rem", color: "#1A1A1A", marginBottom: "8px" }}>{feature.title}</h3>
                <p style={{ fontSize: "0.875rem", color: "#6B7280", lineHeight: 1.65 }}>{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: "60px 40px", maxWidth: "1100px", margin: "0 auto" }}>
        <div style={{ backgroundColor: "#6366F1", border: "3px solid #1A1A1A", borderRadius: "20px", boxShadow: "8px 8px 0px #1A1A1A", padding: "60px 48px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "32px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "-20px", right: "60px", width: "80px", height: "80px", backgroundColor: "#FBBF24", border: "2px solid #1A1A1A", borderRadius: "14px", transform: "rotate(15deg)", opacity: 0.6 }} />
          <div style={{ position: "absolute", bottom: "-15px", right: "200px", width: "60px", height: "60px", backgroundColor: "#FF6B9D", border: "2px solid #1A1A1A", borderRadius: "50%", opacity: 0.5 }} />
          <div style={{ position: "relative" }}>
            <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "#FFFFFF", margin: "0 0 8px 0", lineHeight: 1.2 }}>Ready to close more deals?</h2>
            <p style={{ color: "#C7D2FE", fontSize: "1rem", margin: 0 }}>Start your AI-powered sales journey today. No credit card required.</p>
          </div>
          <Link href="/sign-up" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "14px 28px", backgroundColor: "#FFFFFF", color: "#6366F1", border: "2px solid #1A1A1A", borderRadius: "12px", fontWeight: 800, fontSize: "1rem", textDecoration: "none", boxShadow: "4px 4px 0px #1A1A1A", whiteSpace: "nowrap" }}>
            Get Started Free <LuArrowRight size={18} />
          </Link>
        </div>
      </section>

      <footer style={{ borderTop: "2px solid #1A1A1A", backgroundColor: "#FFFFFF", padding: "32px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
          <PravahaLogo size="xs" showText={true} />
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <Link href="/pricing" style={{ fontSize: "0.85rem", color: "#6B7280", fontWeight: 600, textDecoration: "none" }}>Pricing</Link>
          <Link href="/sign-in" style={{ fontSize: "0.85rem", color: "#6B7280", fontWeight: 600, textDecoration: "none" }}>Sign In</Link>
          <Link href="/sign-up" style={{ fontSize: "0.85rem", color: "#6B7280", fontWeight: 600, textDecoration: "none" }}>Get Started</Link>
        </div>
        <p style={{ fontSize: "0.8rem", color: "#9CA3AF", margin: 0, width: "100%", textAlign: "center", paddingTop: "16px", borderTop: "1px solid #E5E5E5" }}>2024 Pravaha. AI-powered sales execution platform.</p>
      </footer>

      <style>{`
        @keyframes ticker {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </main>
  );
}
