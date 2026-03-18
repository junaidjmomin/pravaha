"use client";

import Link from "next/link";
import { LuBrain, LuZap, LuFileText, LuPhone, LuMail, LuArrowRight, LuCheck, LuBarChart4 } from "react-icons/lu";

const FEATURES = [
  { icon: <LuBrain size={22} />, title: "Role-Based AI", desc: "Different AI personas for reps, coaches & admins — all powered by Groq Llama3.", color: "#6366F1", bg: "#EEF2FF" },
  { icon: <LuZap size={22} />, title: "Real-Time Coaching", desc: "Live objection detection on calls via VAPI webhooks + WebSocket push to rep's screen.", color: "#FF6B9D", bg: "#FFF0F5" },
  { icon: <LuFileText size={22} />, title: "Smart Proposals", desc: "AI-generated proposals with buyer-facing chat widget and engagement tracking.", color: "#22C55E", bg: "#F0FFF4" },
  { icon: <LuPhone size={22} />, title: "AI Agent Calls", desc: "Automated outbound calls with VAPI + Twilio. Summaries and recordings saved.", color: "#FF6633", bg: "#FFF7F0" },
  { icon: <LuMail size={22} />, title: "Mass Mail", desc: "AI-crafted personalized emails sent via SMTP at scale from the dashboard.", color: "#A855F7", bg: "#F9F0FF" },
  { icon: <LuBarChart4 size={22} />, title: "Sales Analytics", desc: "Pipeline health, conversion trends, deal risks — all in one dashboard.", color: "#FBBF24", bg: "#FFFBEB" },
];

const TICKER_ITEMS = ["GROQ · LLAMA3", "RAG PIPELINE", "PINECONE VECTOR DB", "COHERE EMBEDDINGS", "VAPI + TWILIO", "LANGCHAIN", "MONGODB ATLAS", "NEOBRUTALISM UI"];

export default function LandingPage() {
  return (
    <main style={{ backgroundColor: "#FAFAF5", backgroundImage: "linear-gradient(#E5E5DD 1px, transparent 1px), linear-gradient(90deg, #E5E5DD 1px, transparent 1px)", backgroundSize: "24px 24px", minHeight: "100vh", color: "#1A1A1A" }}>

      {/* Navbar */}
      <nav style={{ borderBottom: "2px solid #1A1A1A", backgroundColor: "#FFFFFF", padding: "0 40px", display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "38px", height: "38px", backgroundColor: "#6366F1", border: "2px solid #1A1A1A", borderRadius: "10px", boxShadow: "3px 3px 0px #1A1A1A", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <LuBrain size={20} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: "1.25rem", color: "#1A1A1A" }}>Pravaha</span>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <Link href="/pricing" style={{ padding: "8px 14px", color: "#1A1A1A", fontWeight: 800, fontSize: "0.875rem", textDecoration: "none" }}>
            Pricing
          </Link>
          <Link href="/sign-in" style={{ padding: "8px 18px", backgroundColor: "#FFFFFF", color: "#1A1A1A", border: "2px solid #1A1A1A", borderRadius: "10px", fontWeight: 700, fontSize: "0.875rem", textDecoration: "none", boxShadow: "3px 3px 0px #1A1A1A", transition: "all 0.1s" }}>
            Sign In
          </Link>
          <Link href="/sign-up" style={{ padding: "8px 18px", backgroundColor: "#6366F1", color: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "10px", fontWeight: 700, fontSize: "0.875rem", textDecoration: "none", boxShadow: "3px 3px 0px #1A1A1A", transition: "all 0.1s" }}>
            Get Started →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: "80px 40px 60px", maxWidth: "1100px", margin: "0 auto", position: "relative" }}>
        {/* Decorative shapes */}
        <div style={{ position: "absolute", top: "60px", right: "40px", width: "80px", height: "80px", backgroundColor: "#FF6B9D", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", transform: "rotate(12deg)", opacity: 0.8 }} />
        <div style={{ position: "absolute", top: "160px", right: "160px", width: "50px", height: "50px", backgroundColor: "#FBBF24", border: "2px solid #1A1A1A", borderRadius: "50%", boxShadow: "3px 3px 0px #1A1A1A", opacity: 0.8 }} />
        <div style={{ position: "absolute", bottom: "20px", left: "10px", width: "60px", height: "60px", backgroundColor: "#C4B5FD", border: "2px solid #1A1A1A", borderRadius: "10px", boxShadow: "4px 4px 0px #1A1A1A", transform: "rotate(-8deg)", opacity: 0.8 }} />

        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 14px", backgroundColor: "#FBBF24", border: "2px solid #1A1A1A", borderRadius: "9999px", boxShadow: "3px 3px 0px #1A1A1A", fontSize: "0.75rem", fontWeight: 800, color: "#1A1A1A", marginBottom: "24px" }}>
          <LuZap size={12} /> BUILT FOR 100x BUILDATHON
        </div>

        <h1 style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontWeight: 800, color: "#1A1A1A", lineHeight: 1.05, letterSpacing: "-0.02em", marginBottom: "20px", maxWidth: "800px" }}>
          Close More Deals<br />
          <span style={{ color: "#6366F1" }}>with AI Sales</span><br />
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

      {/* Ticker */}
      <div style={{ backgroundColor: "#6366F1", borderTop: "2px solid #1A1A1A", borderBottom: "2px solid #1A1A1A", padding: "12px 0", overflow: "hidden", whiteSpace: "nowrap" }}>
        <div style={{ display: "inline-flex", gap: "48px", animation: "ticker 20s linear infinite" }}>
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} style={{ fontSize: "0.875rem", fontWeight: 700, color: "#FFFFFF", letterSpacing: "0.05em" }}>
              ◆ {item}
            </span>
          ))}
        </div>
      </div>

      {/* Features */}
      <section style={{ padding: "80px 40px", maxWidth: "1100px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "48px" }}>
          <h2 style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 800, color: "#1A1A1A", margin: 0 }}>Everything Your Team Needs</h2>
          <div style={{ height: "4px", flex: 1, backgroundColor: "#1A1A1A", borderRadius: "2px", maxWidth: "200px" }} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
          {FEATURES.map((feat) => (
            <div
              key={feat.title}
              style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "5px 5px 0px #1A1A1A", padding: "24px", transition: "all 0.1s", cursor: "default" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(-2px,-2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "7px 7px 0px #1A1A1A"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(0,0)"; (e.currentTarget as HTMLElement).style.boxShadow = "5px 5px 0px #1A1A1A"; }}
            >
              <div style={{ width: "48px", height: "48px", backgroundColor: feat.bg, border: "2px solid #1A1A1A", borderRadius: "12px", boxShadow: "3px 3px 0px #1A1A1A", display: "flex", alignItems: "center", justifyContent: "center", color: feat.color, marginBottom: "16px" }}>
                {feat.icon}
              </div>
              <h3 style={{ fontWeight: 800, fontSize: "1.1rem", color: "#1A1A1A", marginBottom: "8px" }}>{feat.title}</h3>
              <p style={{ fontSize: "0.875rem", color: "#6B7280", lineHeight: 1.6 }}>{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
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

      {/* Footer */}
      <footer style={{ borderTop: "2px solid #1A1A1A", backgroundColor: "#FFFFFF", padding: "24px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "28px", height: "28px", backgroundColor: "#6366F1", border: "2px solid #1A1A1A", borderRadius: "8px", boxShadow: "2px 2px 0px #1A1A1A", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <LuBrain size={14} color="white" />
          </div>
          <span style={{ fontWeight: 800, color: "#1A1A1A", fontSize: "0.9rem" }}>Pravaha</span>
        </div>
        <p style={{ fontSize: "0.78rem", color: "#9CA3AF", margin: 0 }}>Built with ⚡ for 100x Buildathon · Powered by Groq + Pinecone + VAPI</p>
      </footer>

      <style>{`
        @keyframes ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      `}</style>
    </main>
  );
}
