"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { LuBrain, LuZap, LuFileText, LuPhone, LuMail, LuArrowRight, LuCheck, LuChartBar, LuSparkles, LuTarget, LuTrendingUp, LuUsers, LuPlay, LuChevronDown } from "react-icons/lu";
import { PravahaLogo } from "@/components/PravahaLogo";
import { AnimatedSection, StaggeredChildren, CountUp } from "@/components/landing/AnimatedSection";
import { useScrollY, useParallax } from "@/hooks/useScrollAnimation";

// ===== DATA =====
const FEATURES = [
  { icon: <LuBrain size={24} />, title: "Role-Based AI", desc: "Different AI personas for reps, coaches & admins powered by Groq Llama3.", color: "#6366F1", bg: "#EEF2FF" },
  { icon: <LuZap size={24} />, title: "Real-Time Coaching", desc: "Live objection detection on calls via VAPI webhooks + WebSocket push.", color: "#FF6B9D", bg: "#FFF0F5" },
  { icon: <LuFileText size={24} />, title: "Smart Proposals", desc: "AI-generated proposals with buyer-facing chat and engagement tracking.", color: "#22C55E", bg: "#F0FFF4" },
  { icon: <LuPhone size={24} />, title: "AI Agent Calls", desc: "Automated outbound calls with VAPI + Twilio. Summaries saved.", color: "#FF6633", bg: "#FFF7F0" },
  { icon: <LuMail size={24} />, title: "Mass Mail", desc: "AI-crafted personalized emails sent via SMTP at scale.", color: "#A855F7", bg: "#F9F0FF" },
  { icon: <LuChartBar size={24} />, title: "Sales Analytics", desc: "Pipeline health, conversion trends, deal risks in one dashboard.", color: "#FBBF24", bg: "#FFFBEB" },
];

const STATS = [
  { value: 47, suffix: "%", label: "Faster Deal Closure" },
  { value: 3, suffix: "x", label: "More Qualified Leads" },
  { value: 89, suffix: "%", label: "Customer Satisfaction" },
  { value: 12, suffix: "hrs", label: "Saved Per Week" },
];

const TRUSTED_COMPANIES = [
  { name: "TechCorp", logo: "/images/company-logo-1.jpg" },
  { name: "DataFlow", logo: "/images/company-logo-2.jpg" },
  { name: "CloudSync", logo: "/images/company-logo-3.jpg" },
  { name: "Innovate", logo: "/images/company-logo-4.jpg" },
  { name: "ScaleUp", logo: "/images/company-logo-5.jpg" },
];

const TESTIMONIALS = [
  { name: "Sarah Chen", role: "VP Sales, TechCorp", quote: "Pravaha transformed our sales process. We closed 47% more deals in Q1.", avatar: "SC" },
  { name: "Mike Johnson", role: "Sales Director, DataFlow", quote: "The real-time coaching feature is a game-changer for our team.", avatar: "MJ" },
  { name: "Lisa Park", role: "CEO, ScaleUp", quote: "Best investment we made. ROI was visible within the first month.", avatar: "LP" },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Connect Your Data", desc: "Integrate your CRM, email, and calendar in minutes.", icon: <LuTarget size={28} /> },
  { step: "02", title: "AI Learns Your Style", desc: "Our AI analyzes your best performers to replicate success.", icon: <LuBrain size={28} /> },
  { step: "03", title: "Scale & Automate", desc: "Deploy AI agents for calls, emails, and proposal generation.", icon: <LuTrendingUp size={28} /> },
];

export default function LandingPage() {
  const scrollY = useScrollY();
  const [parallaxRef, parallaxOffset] = useParallax(0.3);
  const [isNavSolid, setIsNavSolid] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    setIsNavSolid(scrollY > 50);
  }, [scrollY]);

  // Auto-rotate features
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % FEATURES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="bg-[#0A0A0A] min-h-screen text-white overflow-x-hidden">
      {/* ===== NAVBAR ===== */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: "0 40px",
          height: "72px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: isNavSolid ? "rgba(10, 10, 10, 0.95)" : "transparent",
          backdropFilter: isNavSolid ? "blur(20px)" : "none",
          borderBottom: isNavSolid ? "1px solid rgba(255,255,255,0.1)" : "none",
          transition: "all 0.3s ease",
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
          <div style={{ width: "36px", height: "36px", backgroundColor: "#6366F1", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <LuSparkles size={20} color="#fff" />
          </div>
          <span style={{ fontWeight: 700, fontSize: "1.25rem", color: "#fff", fontFamily: "var(--font-display)" }}>Pravaha</span>
        </Link>

        <div style={{ display: "flex", gap: "32px", alignItems: "center" }}>
          <Link href="#features" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.7)", textDecoration: "none", transition: "color 0.2s" }}>Features</Link>
          <Link href="#how-it-works" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.7)", textDecoration: "none", transition: "color 0.2s" }}>How it Works</Link>
          <Link href="/pricing" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.7)", textDecoration: "none", transition: "color 0.2s" }}>Pricing</Link>
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <Link href="/sign-in" style={{ padding: "10px 20px", color: "#fff", fontSize: "0.9rem", fontWeight: 600, textDecoration: "none" }}>
            Sign In
          </Link>
          <Link
            href="/sign-up"
            style={{
              padding: "10px 24px",
              backgroundColor: "#6366F1",
              color: "#fff",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "0.9rem",
              textDecoration: "none",
              transition: "all 0.2s",
            }}
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <section
        ref={parallaxRef}
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "120px 40px 80px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Animated gradient background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99, 102, 241, 0.3), transparent)",
            transform: `translateY(${parallaxOffset * 0.5}px)`,
          }}
        />
        
        {/* Grid pattern */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
            transform: `translateY(${parallaxOffset * 0.2}px)`,
          }}
        />

        {/* Floating orbs */}
        <div style={{ position: "absolute", top: "20%", left: "15%", width: "300px", height: "300px", backgroundColor: "#6366F1", borderRadius: "50%", filter: "blur(120px)", opacity: 0.2, transform: `translateY(${parallaxOffset * -0.3}px)` }} />
        <div style={{ position: "absolute", bottom: "20%", right: "15%", width: "250px", height: "250px", backgroundColor: "#FF6B9D", borderRadius: "50%", filter: "blur(100px)", opacity: 0.15, transform: `translateY(${parallaxOffset * -0.5}px)` }} />

        <AnimatedSection animation="blur" duration={1} style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: "900px" }}>
          {/* Badge */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "8px 16px", backgroundColor: "rgba(99, 102, 241, 0.15)", border: "1px solid rgba(99, 102, 241, 0.3)", borderRadius: "9999px", marginBottom: "32px" }}>
            <LuSparkles size={14} color="#6366F1" />
            <span style={{ fontSize: "0.85rem", color: "#A5B4FC", fontWeight: 500 }}>AI-Powered Sales Platform</span>
          </div>

          <h1 style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.03em", marginBottom: "24px", fontFamily: "var(--font-display)" }}>
            Close deals faster with{" "}
            <span style={{ background: "linear-gradient(135deg, #6366F1 0%, #A855F7 50%, #FF6B9D 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              AI superpowers
            </span>
          </h1>

          <p style={{ fontSize: "1.25rem", color: "rgba(255,255,255,0.6)", maxWidth: "600px", margin: "0 auto 40px", lineHeight: 1.6 }}>
            Pravaha gives your sales team real-time coaching, automated outreach, and intelligent proposals — all powered by cutting-edge AI.
          </p>

          <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              href="/sign-up"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                padding: "16px 32px",
                backgroundColor: "#6366F1",
                color: "#fff",
                borderRadius: "12px",
                fontWeight: 600,
                fontSize: "1rem",
                textDecoration: "none",
                transition: "all 0.2s",
                boxShadow: "0 0 40px rgba(99, 102, 241, 0.4)",
              }}
            >
              Start for Free <LuArrowRight size={18} />
            </Link>
            <Link
              href="#demo"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                padding: "16px 32px",
                backgroundColor: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#fff",
                borderRadius: "12px",
                fontWeight: 600,
                fontSize: "1rem",
                textDecoration: "none",
                transition: "all 0.2s",
              }}
            >
              <LuPlay size={18} /> Watch Demo
            </Link>
          </div>
        </AnimatedSection>

        {/* Scroll indicator */}
        <AnimatedSection animation="fade-up" delay={1} style={{ position: "absolute", bottom: "40px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Scroll to explore</span>
          <LuChevronDown size={20} color="rgba(255,255,255,0.4)" style={{ animation: "bounce 2s infinite" }} />
        </AnimatedSection>
      </section>

      {/* ===== TRUSTED BY ===== */}
      <section style={{ padding: "60px 40px", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <AnimatedSection animation="fade-up">
          <p style={{ textAlign: "center", fontSize: "0.85rem", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: "32px" }}>
            Trusted by innovative sales teams
          </p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "60px", flexWrap: "wrap", opacity: 0.5 }}>
            {TRUSTED_COMPANIES.map((company) => (
              <Image
                key={company.name}
                src={company.logo}
                alt={`${company.name} logo`}
                width={120}
                height={48}
                style={{ height: "40px", width: "auto", objectFit: "contain", filter: "brightness(0) invert(1)", transition: "opacity 0.2s" }}
              />
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section style={{ padding: "100px 40px", maxWidth: "1200px", margin: "0 auto" }}>
        <AnimatedSection animation="fade-up">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "40px" }}>
            {STATS.map((stat, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: 700, color: "#fff", lineHeight: 1, fontFamily: "var(--font-display)" }}>
                  <CountUp end={stat.value} suffix={stat.suffix} />
                </div>
                <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.5)", marginTop: "8px" }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ===== FEATURES SECTION (STICKY SCROLL) ===== */}
      <section id="features" style={{ padding: "100px 40px", maxWidth: "1400px", margin: "0 auto" }}>
        <AnimatedSection animation="fade-up" style={{ marginBottom: "80px", textAlign: "center" }}>
          <h2 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, marginBottom: "16px", fontFamily: "var(--font-display)" }}>
            Everything your team needs
          </h2>
          <p style={{ fontSize: "1.125rem", color: "rgba(255,255,255,0.5)", maxWidth: "600px", margin: "0 auto" }}>
            A complete AI-powered sales platform to accelerate every stage of your pipeline.
          </p>
        </AnimatedSection>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "24px" }}>
          {FEATURES.map((feat, i) => (
            <AnimatedSection key={i} animation="scale" delay={i * 0.1}>
              <div
                style={{
                  padding: "32px",
                  backgroundColor: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "20px",
                  transition: "all 0.3s ease",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.06)";
                  (e.currentTarget as HTMLElement).style.borderColor = feat.color;
                  (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.03)";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)";
                  (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                }}
              >
                <div style={{ width: "56px", height: "56px", backgroundColor: feat.bg, borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", color: feat.color, marginBottom: "20px" }}>
                  {feat.icon}
                </div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "12px", fontFamily: "var(--font-display)" }}>{feat.title}</h3>
                <p style={{ fontSize: "0.95rem", color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>{feat.desc}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section id="how-it-works" style={{ padding: "100px 40px", backgroundColor: "rgba(255,255,255,0.02)" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <AnimatedSection animation="fade-up" style={{ marginBottom: "80px", textAlign: "center" }}>
          <h2 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, marginBottom: "16px", fontFamily: "var(--font-display)" }}>
              How it works
          </h2>
            <p style={{ fontSize: "1.125rem", color: "rgba(255,255,255,0.5)", maxWidth: "500px", margin: "0 auto" }}>
              Get started in three simple steps
            </p>
          </AnimatedSection>

          <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
            {HOW_IT_WORKS.map((item, i) => (
              <AnimatedSection key={i} animation={i % 2 === 0 ? "fade-left" : "fade-right"} delay={i * 0.15}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "40px",
                    padding: "40px",
                    backgroundColor: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "24px",
                  }}
                >
                  <div style={{ fontSize: "5rem", fontWeight: 800, color: "rgba(99, 102, 241, 0.2)", lineHeight: 1, fontFamily: "var(--font-mono)" }}>
                    {item.step}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ width: "52px", height: "52px", backgroundColor: "#6366F1", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
                      {item.icon}
                    </div>
                    <h3 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "8px", fontFamily: "var(--font-display)" }}>{item.title}</h3>
                    <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>{item.desc}</p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section style={{ padding: "100px 40px", maxWidth: "1200px", margin: "0 auto" }}>
        <AnimatedSection animation="fade-up" style={{ marginBottom: "60px", textAlign: "center" }}>
          <h2 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, marginBottom: "16px", fontFamily: "var(--font-display)" }}>
            Loved by sales teams
          </h2>
        </AnimatedSection>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "24px" }}>
          {TESTIMONIALS.map((t, i) => (
            <AnimatedSection key={i} animation="fade-up" delay={i * 0.1}>
              <div
                style={{
                  padding: "32px",
                  backgroundColor: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "20px",
                  height: "100%",
                }}
              >
                <p style={{ fontSize: "1.1rem", color: "rgba(255,255,255,0.8)", lineHeight: 1.7, marginBottom: "24px", fontStyle: "italic" }}>
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "44px", height: "44px", backgroundColor: "#6366F1", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: "0.9rem" }}>
                    {t.avatar}
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: "0.95rem" }}>{t.name}</p>
                    <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.5)" }}>{t.role}</p>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section style={{ padding: "100px 40px" }}>
        <AnimatedSection animation="scale">
          <div
            style={{
              maxWidth: "1000px",
              margin: "0 auto",
              padding: "80px 60px",
              background: "linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(168, 85, 247, 0.2) 100%)",
              border: "1px solid rgba(99, 102, 241, 0.3)",
              borderRadius: "32px",
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Glow effect */}
            <div style={{ position: "absolute", top: "-100px", left: "50%", transform: "translateX(-50%)", width: "400px", height: "400px", backgroundColor: "#6366F1", borderRadius: "50%", filter: "blur(150px)", opacity: 0.3 }} />

            <div style={{ position: "relative", zIndex: 1 }}>
              <h2 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, marginBottom: "16px", fontFamily: "var(--font-display)" }}>
                Ready to supercharge your sales?
              </h2>
              <p style={{ fontSize: "1.125rem", color: "rgba(255,255,255,0.6)", maxWidth: "500px", margin: "0 auto 40px" }}>
                Join thousands of sales teams using Pravaha to close more deals, faster.
              </p>
              <Link
                href="/sign-up"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "18px 40px",
                  backgroundColor: "#fff",
                  color: "#0A0A0A",
                  borderRadius: "12px",
                  fontWeight: 700,
                  fontSize: "1.1rem",
                  textDecoration: "none",
                  transition: "all 0.2s",
                }}
              >
                Get Started Free <LuArrowRight size={20} />
              </Link>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* ===== FOOTER ===== */}
      <footer style={{ padding: "60px 40px 40px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "40px" }}>
            <div>
              <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none", marginBottom: "16px" }}>
                <div style={{ width: "32px", height: "32px", backgroundColor: "#6366F1", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <LuSparkles size={16} color="#fff" />
                </div>
                <span style={{ fontWeight: 700, fontSize: "1.1rem", color: "#fff", fontFamily: "var(--font-display)" }}>Pravaha</span>
              </Link>
              <p style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.4)", maxWidth: "300px" }}>
                AI-powered sales platform for modern teams.
              </p>
            </div>

            <div style={{ display: "flex", gap: "60px", flexWrap: "wrap" }}>
              <div>
                <h4 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "16px", color: "rgba(255,255,255,0.8)" }}>Product</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <Link href="#features" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.5)", textDecoration: "none" }}>Features</Link>
                  <Link href="/pricing" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.5)", textDecoration: "none" }}>Pricing</Link>
                  <Link href="#" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.5)", textDecoration: "none" }}>Integrations</Link>
                </div>
              </div>
              <div>
                <h4 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "16px", color: "rgba(255,255,255,0.8)" }}>Company</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <Link href="#" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.5)", textDecoration: "none" }}>About</Link>
                  <Link href="#" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.5)", textDecoration: "none" }}>Blog</Link>
                  <Link href="#" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.5)", textDecoration: "none" }}>Careers</Link>
                </div>
              </div>
            </div>
          </div>

          <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
            <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.4)" }}>
              2024 Pravaha. All rights reserved.
            </p>
            <div style={{ display: "flex", gap: "24px" }}>
              <Link href="#" style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>Privacy</Link>
              <Link href="#" style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>Terms</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* ===== ANIMATIONS ===== */}
      <style>{`
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-8px); }
          60% { transform: translateY(-4px); }
        }
      `}</style>
    </main>
  );
}
