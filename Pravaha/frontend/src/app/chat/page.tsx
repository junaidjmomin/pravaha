"use client";
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FaVolumeMute } from "react-icons/fa";
import { FaVolumeHigh } from "react-icons/fa6";
import { LuBrain, LuUsers, LuBarChart4, LuSend, LuMic, LuChevronRight, LuLightbulb, LuZap } from "react-icons/lu";
import Markdown from "react-markdown";
import { API_BASE_URL, getAuthHeaders } from "@/lib/api";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

type Role = "user" | "team" | "admin";

const ROLE_CONFIG: Record<Role, { label: string; placeholder: string; color: string; badgeColor: string; icon: React.ReactNode }> = {
  user: {
    label: "Product Assistant",
    placeholder: "Ask me anything about our product…",
    color: "#6366F1",
    badgeColor: "#EEF2FF",
    icon: <LuBrain size={14} />,
  },
  team: {
    label: "Sales Coach",
    placeholder: "Describe the objection you're facing…",
    color: "#22C55E",
    badgeColor: "#F0FFF4",
    icon: <LuUsers size={14} />,
  },
  admin: {
    label: "Sales Intelligence",
    placeholder: "Ask about pipeline health, deal risks, team performance…",
    color: "#A855F7",
    badgeColor: "#F9F0FF",
    icon: <LuBarChart4 size={14} />,
  },
};

const OBJECTION_TEMPLATES: [string, string][] = [
  ["💸 Too Expensive", "The prospect says the price is too high. How should I respond?"],
  ["🏢 Using Competitor", "The prospect says they already use a competitor. What should I say?"],
  ["⏰ Not Right Time", "The prospect says now is not a good time. How do I handle this?"],
  ["🤔 Need to Think", "The prospect says they need to think about it. How do I keep momentum?"],
  ["👔 Need Approval", "The prospect needs approval from leadership. What are the next steps?"],
  ["📊 No ROI Proof", "The prospect wants proof of ROI before committing. How do I respond?"],
];

const ADMIN_QUERIES: string[] = [
  "Summarize the current pipeline health",
  "What are the most common objections from recent calls?",
  "Which deals are at risk this month?",
  "What is the team conversion rate trend?",
  "Recommend top actions for this week",
];

interface ChatMessage { isUser: boolean; message: string; }

function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [role, setRole] = useState<Role>("user");
  const [showPanel, setShowPanel] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const storedRole = (localStorage.getItem("userRole") || "user") as Role;
    setRole(storedRole);
    if (storedRole === "team") setShowPanel(true);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const speak = (text: string) => {
    try {
      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      synth.speak(utterance);
    } catch { /* ignore */ }
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) { toast.error("Message cannot be empty"); return; }

    setMessages((p) => [...p, { isUser: true, message: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/chat/response?query=${encodeURIComponent(trimmed)}`,
        {},
        { headers: getAuthHeaders() }
      );
      const reply = response.data.response || response.data;
      console.log('=== API Response ===', response.data);
      console.log('=== Extracted reply ===', reply);
      console.log('=== Current messages before ===', messages);
      
      if (reply && typeof reply === 'string' && reply.trim()) {
        console.log('✅ Valid reply, adding to messages...');
        setMessages((p) => {
          const updated = [...p, { isUser: false, message: reply }];
          console.log('=== Messages after setMessages ===', updated);
          return updated;
        });
        if (ttsEnabled) speak(reply);
      } else {
        console.error('❌ Empty or invalid reply received:', reply, 'Type:', typeof reply);
        setMessages((p) => [...p, { isUser: false, message: "Sorry, I couldn't generate a response. Please try again." }]);
      }
    } catch (error: any) {
      setMessages((p) => p.slice(0, -1));
      if (error.response?.status === 401) {
        toast.error("Session expired. Signing in…");
        router.push("/sign-in");
      } else {
        toast.error("Failed to get response. Try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const config = ROLE_CONFIG[role] || ROLE_CONFIG.user;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", backgroundColor: "#FAFAF5", backgroundImage: "linear-gradient(#E5E5DD 1px, transparent 1px), linear-gradient(90deg, #E5E5DD 1px, transparent 1px)", backgroundSize: "24px 24px" }}>

      {/* Header */}
      <div style={{ padding: "14px 20px", borderBottom: "2px solid #1A1A1A", backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <h1 style={{ fontWeight: 800, fontSize: "1.375rem", color: "#1A1A1A", margin: 0 }}>AI Chat</h1>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "3px 10px", backgroundColor: config.badgeColor, border: "2px solid #1A1A1A", borderRadius: "9999px", fontSize: "0.7rem", fontWeight: 700, color: config.color }}>
            {config.icon} {config.label}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {(role === "team" || role === "admin") && (
            <button
              onClick={() => setShowPanel((p) => !p)}
              style={{ padding: "6px 12px", backgroundColor: showPanel ? config.color : "#FFFFFF", color: showPanel ? "#FFFFFF" : config.color, border: `2px solid ${config.color}`, borderRadius: "10px", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer", boxShadow: "3px 3px 0px #1A1A1A", transition: "all 0.1s" }}
            >
              {showPanel ? "Hide Panel" : "Show Panel"}
            </button>
          )}
          <button
            onClick={() => setTtsEnabled((p) => !p)}
            title="Toggle text-to-speech"
            style={{ padding: "8px 10px", backgroundColor: ttsEnabled ? "#6366F1" : "#FFFFFF", color: ttsEnabled ? "#FFFFFF" : "#1A1A1A", border: "2px solid #1A1A1A", borderRadius: "10px", cursor: "pointer", boxShadow: "3px 3px 0px #1A1A1A", display: "flex", alignItems: "center" }}
          >
            {ttsEnabled ? <FaVolumeHigh size={15} /> : <FaVolumeMute size={15} />}
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* Chat area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
            {messages.length === 0 ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1, gap: "16px", opacity: 0.6 }}>
                <div style={{ width: "64px", height: "64px", backgroundColor: "#6366F1", border: "2px solid #1A1A1A", borderRadius: "18px", boxShadow: "4px 4px 0px #1A1A1A", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <LuBrain size={32} color="white" />
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "#1A1A1A", marginBottom: "4px" }}>Pravaha AI</div>
                  <div style={{ fontSize: "0.875rem", color: "#6B7280" }}>{config.placeholder}</div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => (
                  <div
                    key={`msg-${i}`}
                    style={{ display: "flex", flexDirection: "column", alignItems: msg.isUser ? "flex-end" : "flex-start", maxWidth: "80%", alignSelf: msg.isUser ? "flex-end" : "flex-start" }}
                  >
                    <div style={msg.isUser ? {
                      backgroundColor: "#6366F1",
                      color: "#FFFFFF",
                      border: "2px solid #1A1A1A",
                      borderRadius: "14px 14px 4px 14px",
                      boxShadow: "3px 3px 0px #1A1A1A",
                      padding: "10px 16px",
                      fontSize: "0.9rem",
                      lineHeight: "1.5",
                    } : {
                      backgroundColor: "#FFFFFF",
                      color: "#1A1A1A",
                      border: "2px solid #1A1A1A",
                      borderRadius: "14px 14px 14px 4px",
                      boxShadow: "3px 3px 0px #1A1A1A",
                      padding: "10px 16px",
                      fontSize: "0.9rem",
                      lineHeight: "1.5",
                    }}>
                      {msg.isUser ? msg.message : <Markdown>{msg.message}</Markdown>}
                    </div>
                  </div>
                ))}
              </>
            )}

            {loading && (
              <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                <div style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "14px 14px 14px 4px", boxShadow: "3px 3px 0px #1A1A1A", padding: "12px 16px" }}>
                  <div style={{ display: "flex", gap: "6px" }}>
                    {[0, 1, 2].map((i) => (
                      <div key={i} style={{ width: "8px", height: "8px", backgroundColor: "#6366F1", borderRadius: "50%", animation: `bounce 1s ${i * 0.2}s infinite` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input area */}
          <div className="pb-16 md:pb-0" style={{ padding: "16px 20px", borderTop: "2px solid #1A1A1A", backgroundColor: "#FFFFFF", flexShrink: 0 }}>
            <div style={{ display: "flex", gap: "10px", maxWidth: "800px", margin: "0 auto" }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
                placeholder={config.placeholder}
                style={{ flex: 1, padding: "12px 16px", backgroundColor: "#FAFAF5", border: "2px solid #1A1A1A", borderRadius: "10px", fontSize: "0.9rem", color: "#1A1A1A", outline: "none", transition: "box-shadow 0.15s" }}
                onFocus={(e) => { e.target.style.borderColor = "#6366F1"; e.target.style.boxShadow = "4px 4px 0px #6366F1"; }}
                onBlur={(e) => { e.target.style.borderColor = "#1A1A1A"; e.target.style.boxShadow = "none"; }}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={loading}
                style={{ padding: "12px 18px", backgroundColor: loading ? "#9CA3AF" : "#6366F1", color: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "10px", cursor: loading ? "not-allowed" : "pointer", boxShadow: loading ? "none" : "4px 4px 0px #1A1A1A", fontWeight: 700, display: "flex", alignItems: "center", gap: "6px", transition: "all 0.1s" }}
                onMouseEnter={(e) => { if (!loading) { (e.currentTarget as HTMLElement).style.transform = "translate(2px,2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "2px 2px 0px #1A1A1A"; } }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(0,0)"; (e.currentTarget as HTMLElement).style.boxShadow = loading ? "none" : "4px 4px 0px #1A1A1A"; }}
              >
                <LuSend size={16} /> Send
              </button>
            </div>
            <div style={{ textAlign: "center", marginTop: "8px", fontSize: "0.7rem", color: "#9CA3AF" }}>
              Press Enter to send · Shift+Enter for new line
            </div>
          </div>
        </div>

        {/* Side panel — team coach or admin insights */}
        <AnimatePresence>
          {showPanel && (role === "team" || role === "admin") && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-y-0 right-0 z-40 md:relative md:inset-auto md:z-auto"
              style={{ borderLeft: "2px solid #1A1A1A", backgroundColor: "#FFFFFF", overflow: "hidden", flexShrink: 0 }}
            >
              <div style={{ width: 280, height: "100%", overflowY: "auto", padding: "16px" }}>
                {role === "team" && (
                  <>
                    <div style={{ fontWeight: 800, fontSize: "0.875rem", color: "#22C55E", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <LuLightbulb size={14} /> OBJECTION TEMPLATES
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "20px" }}>
                      {OBJECTION_TEMPLATES.map(([label, prompt]) => (
                        <button
                          key={label}
                          onClick={() => sendMessage(prompt)}
                          style={{ textAlign: "left", padding: "10px 12px", backgroundColor: "#F0FFF4", border: "2px solid #1A1A1A", borderRadius: "10px", boxShadow: "3px 3px 0px #1A1A1A", fontSize: "0.8rem", fontWeight: 600, color: "#1A1A1A", cursor: "pointer", transition: "all 0.1s" }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(2px,2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "1px 1px 0px #1A1A1A"; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(0,0)"; (e.currentTarget as HTMLElement).style.boxShadow = "3px 3px 0px #1A1A1A"; }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: "0.875rem", color: "#22C55E", marginBottom: "10px" }}>📌 PRO TIPS</div>
                    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
                      {["Always acknowledge before rebutting", 'Use "feel, felt, found" framework', "Ask discovery questions first", "Reference case studies", "Mirror the prospect's language"].map((tip) => (
                        <li key={tip} style={{ fontSize: "0.78rem", color: "#374151", padding: "8px 10px", backgroundColor: "#FAFAF5", border: "1.5px solid #E5E5DD", borderRadius: "8px", display: "flex", alignItems: "flex-start", gap: "6px" }}>
                          <span style={{ color: "#22C55E", marginTop: "1px", flexShrink: 0 }}>✓</span> {tip}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {role === "admin" && (
                  <>
                    <div style={{ fontWeight: 800, fontSize: "0.875rem", color: "#A855F7", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <LuZap size={14} /> QUICK INSIGHTS
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {ADMIN_QUERIES.map((q) => (
                        <button
                          key={q}
                          onClick={() => sendMessage(q)}
                          style={{ textAlign: "left", padding: "10px 12px", backgroundColor: "#F9F0FF", border: "2px solid #1A1A1A", borderRadius: "10px", boxShadow: "3px 3px 0px #1A1A1A", fontSize: "0.8rem", fontWeight: 600, color: "#1A1A1A", cursor: "pointer", transition: "all 0.1s", display: "flex", alignItems: "center", gap: "6px" }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(2px,2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "1px 1px 0px #1A1A1A"; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(0,0)"; (e.currentTarget as HTMLElement).style.boxShadow = "3px 3px 0px #1A1A1A"; }}
                        >
                          <LuChevronRight size={13} style={{ color: "#A855F7", flexShrink: 0 }} /> {q}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}

export default ChatPage;
