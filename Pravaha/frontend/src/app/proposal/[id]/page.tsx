"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import DOMPurify from "dompurify";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { LuEye, LuMessageSquare, LuSend, LuShield, LuSparkles, LuX } from "react-icons/lu";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

type ProposalPayload = {
  html_content?: string;
  created_at?: string;
  proposal_id?: string;
};

const sanitizeHtml = (html: string) => DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });

const leadKey = (proposalId: string) => `proposal-lead:${proposalId}`;
const sessionKey = (proposalId: string) => `proposal-session:${proposalId}`;

export default function ProposalPage() {
  const params = useParams<{ id: string }>();
  const proposalId = Array.isArray(params?.id) ? params.id[0] : params?.id || "";
  const [html, setHtml] = useState("");
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const loadProposal = useCallback(async () => {
    if (!proposalId) return;
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/proposal/${proposalId}`);
      const payload: ProposalPayload = typeof response.data === "string" ? { html_content: response.data } : response.data;
      setHtml(sanitizeHtml(payload.html_content || ""));
      setCreatedAt(payload.created_at || null);
    } catch {
      toast.error("Proposal could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [proposalId]);

  const recordView = useCallback(async () => {
    if (!proposalId) return;
    try {
      await axios.post(`${API_BASE_URL}/proposal/${proposalId}/view`);
    } catch {
      // Views are best-effort for the demo.
    }
  }, [proposalId]);

  useEffect(() => {
    if (!proposalId) {
      setLoading(false);
      return;
    }
    void loadProposal();
    void recordView();

    const savedLead = localStorage.getItem(leadKey(proposalId));
    const savedSession = localStorage.getItem(sessionKey(proposalId));

    if (savedLead) {
      try {
        const parsed = JSON.parse(savedLead);
        setBuyerName(parsed.name || "");
        setBuyerEmail(parsed.email || "");
      } catch {
        localStorage.removeItem(leadKey(proposalId));
        setLeadModalOpen(true);
      }
    } else {
      setLeadModalOpen(true);
    }

    if (savedSession) {
      setSessionId(savedSession);
    } else {
      const nextSession = crypto.randomUUID();
      localStorage.setItem(sessionKey(proposalId), nextSession);
      setSessionId(nextSession);
    }
  }, [loadProposal, proposalId, recordView]);

  const saveLead = () => {
    const trimmedName = buyerName.trim();
    const trimmedEmail = buyerEmail.trim();
    if (!trimmedName || !trimmedEmail) {
      toast.error("Name and email are required.");
      return;
    }

    localStorage.setItem(leadKey(proposalId), JSON.stringify({ name: trimmedName, email: trimmedEmail }));
    setBuyerName(trimmedName);
    setBuyerEmail(trimmedEmail);
    setLeadModalOpen(false);
    setChatOpen(true);
    toast.success("Lead captured.");
  };

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed) {
      toast.error("Type a question first.");
      return;
    }
    if (!buyerName || !buyerEmail) {
      setLeadModalOpen(true);
      return;
    }

    const nextMessages: ChatMessage[] = [...messages, { role: "user", text: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/proposal/${proposalId}/chat`, {
        buyer_name: buyerName,
        buyer_email: buyerEmail,
        message: trimmed,
        session_id: sessionId || crypto.randomUUID(),
      });

      if (!sessionId) {
        const nextSession = response.data?.session_id || crypto.randomUUID();
        setSessionId(nextSession);
        localStorage.setItem(sessionKey(proposalId), nextSession);
      }

      setMessages((current) => [...current, { role: "assistant", text: response.data?.response || "No response returned." }]);
    } catch {
      toast.error("Buyer chat failed.");
      setMessages((current) => current.slice(0, -1));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#fff6c7,_#fafafa_40%,_#e8f3ff_100%)] text-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        <header className="rounded-3xl border-2 border-black bg-white p-5 shadow-[10px_10px_0px_#000]">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.35em] text-slate-500">Buyer Proposal</p>
              <h1 className="mt-2 text-3xl font-black md:text-5xl">Interactive proposal with live buyer chat</h1>
              <p className="mt-2 max-w-3xl text-sm font-medium text-slate-600">
                The proposal stays public, the chat stays contextual, and the lead data stays attached to this session for the local demo.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-black">
              <span className="rounded-full border-2 border-black bg-emerald-200 px-3 py-2">Views tracked</span>
              <span className="rounded-full border-2 border-black bg-cyan-200 px-3 py-2">Buyer chat active</span>
              <span className="rounded-full border-2 border-black bg-amber-200 px-3 py-2">Sanitized HTML</span>
            </div>
          </div>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="rounded-3xl border-2 border-black bg-white p-4 shadow-[10px_10px_0px_#000] md:p-6">
            {loading ? (
              <div className="rounded-2xl border-2 border-dashed border-black bg-slate-50 p-8 text-sm font-medium text-slate-500">
                Loading proposal...
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border-2 border-black">
                <div className="border-b-2 border-black bg-slate-950 px-4 py-3 text-xs font-black uppercase tracking-[0.3em] text-white">
                  Proposal {proposalId}
                  {createdAt ? ` - ${new Date(createdAt).toLocaleString()}` : ""}
                </div>
                <div className="max-h-[calc(100vh-240px)] overflow-auto bg-white p-4 prose prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <div className="rounded-3xl border-2 border-black bg-white p-5 shadow-[10px_10px_0px_#000]">
              <p className="text-xs font-black uppercase tracking-[0.35em] text-slate-500">Lead Capture</p>
              <h2 className="mt-2 text-2xl font-black">Buyer profile</h2>
              <div className="mt-4 space-y-3 text-sm font-medium text-slate-700">
                <div className="rounded-2xl border-2 border-black bg-slate-50 p-4">
                  <div className="text-xs font-black uppercase tracking-[0.25em] text-slate-500">Name</div>
                  <div className="mt-1 font-black">{buyerName || "Not captured"}</div>
                </div>
                <div className="rounded-2xl border-2 border-black bg-slate-50 p-4">
                  <div className="text-xs font-black uppercase tracking-[0.25em] text-slate-500">Email</div>
                  <div className="mt-1 font-black">{buyerEmail || "Not captured"}</div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border-2 border-black bg-white p-5 shadow-[10px_10px_0px_#000]">
              <div className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.25em] text-slate-500">
                <LuShield size={14} />
                Demo safeguards
              </div>
              <ul className="mt-4 space-y-3 text-sm font-medium text-slate-700">
                <li className="flex items-start gap-2"><LuSparkles size={16} className="mt-0.5 shrink-0" /> Proposal HTML is sanitized before rendering.</li>
                <li className="flex items-start gap-2"><LuEye size={16} className="mt-0.5 shrink-0" /> Views are recorded when the page loads.</li>
                <li className="flex items-start gap-2"><LuMessageSquare size={16} className="mt-0.5 shrink-0" /> Chat history stays tied to the browser session.</li>
              </ul>
            </div>
          </aside>
        </main>
      </div>

      <button
        onClick={() => setChatOpen((open) => !open)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border-2 border-black bg-black px-4 py-3 text-sm font-black text-white shadow-[8px_8px_0px_#000]"
      >
        <LuMessageSquare size={16} />
        {chatOpen ? "Close chat" : "Ask about this proposal"}
      </button>

      {chatOpen && (
        <div className="fixed bottom-20 right-5 z-40 w-[min(92vw,360px)] rounded-3xl border-2 border-black bg-white shadow-[10px_10px_0px_#000]">
          <div className="flex items-center justify-between border-b-2 border-black bg-amber-200 px-4 py-3">
            <div>
              <div className="text-xs font-black uppercase tracking-[0.3em] text-slate-600">Buyer Chat</div>
              <div className="text-sm font-black text-slate-950">Ask Pravaha about this proposal</div>
            </div>
            <button onClick={() => setChatOpen(false)} className="rounded-full border-2 border-black bg-white p-2">
              <LuX size={14} />
            </button>
          </div>
          <div className="max-h-[320px] space-y-3 overflow-auto p-4">
            {messages.length ? (
              messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`max-w-[90%] rounded-2xl border-2 border-black px-3 py-2 text-sm font-medium shadow-[4px_4px_0px_#000] ${
                    message.role === "user" ? "ml-auto bg-cyan-200" : "bg-emerald-200"
                  }`}
                >
                  {message.text}
                </div>
              ))
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-black bg-slate-50 p-4 text-sm font-medium text-slate-500">
                Start with pricing, timeline, implementation, or integration questions.
              </div>
            )}
          </div>
          <div className="border-t-2 border-black p-4">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about the proposal..."
              className="min-h-24 w-full rounded-2xl border-2 border-black bg-slate-50 p-3 text-sm font-medium outline-none"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-500">
                Session {sessionId ? "ready" : "pending"}
              </span>
              <button
                onClick={sendMessage}
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-black bg-black px-4 py-2 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LuSend size={14} />
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {leadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-3xl border-2 border-black bg-white p-6 shadow-[10px_10px_0px_#000]">
            <p className="text-xs font-black uppercase tracking-[0.35em] text-slate-500">Lead capture</p>
            <h2 className="mt-2 text-2xl font-black text-slate-950">Unlock the buyer chat</h2>
            <p className="mt-2 text-sm font-medium text-slate-600">
              Save a name and email so the proposal conversation stays attached to this browser session.
            </p>
            <div className="mt-5 space-y-3">
              <input
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Buyer name"
                className="w-full rounded-2xl border-2 border-black bg-slate-50 px-4 py-3 text-sm font-medium outline-none"
              />
              <input
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="Buyer email"
                type="email"
                className="w-full rounded-2xl border-2 border-black bg-slate-50 px-4 py-3 text-sm font-medium outline-none"
              />
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <button onClick={() => setLeadModalOpen(false)} className="rounded-2xl border-2 border-black bg-slate-100 px-4 py-2 text-sm font-black">
                Maybe later
              </button>
              <button onClick={saveLead} className="rounded-2xl border-2 border-black bg-amber-300 px-4 py-2 text-sm font-black">
                Start reading
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
