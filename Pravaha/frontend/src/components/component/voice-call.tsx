"use client";

import { API_BASE_URL, getAuthHeaders } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import axios from "axios";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

type CallStatus = {
  call_id?: string;
  status?: string;
  phone_number?: string;
  customer?: {
    name?: string;
    number?: string;
  };
  started_at?: string;
  ended_at?: string;
  duration_seconds?: number;
  summary?: string;
  key_points?: string[];
  next_steps?: string[];
  objection_summary?: {
    has_objection?: boolean;
    risk_level?: string;
    objections?: Array<{ label?: string; evidence?: string; type?: string }>;
    buying_signals?: Array<{ label?: string; evidence?: string; type?: string }>;
    questions?: string[];
    action_items?: string[];
    recommended_next_step?: string;
    summary_text?: string;
  };
  crm_note?: string;
  crm_note_title?: string;
  follow_up_actions?: string[];
  automation_followups?: string[];
  automation_suggestions?: Array<string | { title?: string; description?: string; action?: string }>;
  buying_signals?: Array<{ label?: string; evidence?: string; type?: string }>;
  open_questions?: string[];
  risk_level?: string;
  recommended_next_step?: string;
  transcript?: string;
  recording_url?: string;
  live_transcript?: Array<{ role?: string; text?: string; timestamp?: string }>;
  last_transcript_at?: string;
  coaching_tip_count?: number;
};

type LiveTranscriptEntry = {
  role: string;
  text: string;
  timestamp: string;
};

type CallHistoryItem = {
  callId: string;
  phoneNumber: string;
  status: string;
  startedAt: string;
  summary?: string;
};

type CallInsights = {
  total_calls?: number;
  total_duration_seconds?: number;
  average_duration_seconds?: number;
  risk_breakdown?: Record<string, number>;
  top_objections?: Array<{ label?: string; count?: number }>;
  top_buying_signals?: Array<{ label?: string; count?: number }>;
  top_next_steps?: Array<{ label?: string; count?: number }>;
  recent_calls?: CallStatus[];
};

interface CoachingTip {
  type: "objection" | "question" | "signal" | "info_request" | "none";
  detected?: string;
  suggested_response?: string;
  relevant_document?: string;
  urgency?: "high" | "medium" | "low";
  timestamp?: string;
}

type CoachingSocketPayload =
  | { event?: "transcript"; transcript?: { role?: string; text?: string; timestamp?: string } }
  | { event?: "coaching_tip"; tip?: CoachingTip }
  | CoachingTip;

const DEFAULT_SCRIPT = `You are a sales assistant whose primary purpose is to increase the company sales using the proposal context.
Ask concise discovery questions, handle objections naturally, and keep responses to 2-3 lines.
Use a friendly call style with light acknowledgement words like "hmmm" and "I understand" when appropriate.`;

function formatTime(value?: string) {
  if (!value) return "pending";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export function VoiceCall() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [script, setScript] = useState(DEFAULT_SCRIPT);
  const [context, setContext] = useState("Loading proposal context...");
  const [loading, setLoading] = useState(false);
  const [callId, setCallId] = useState<string | null>(null);
  const [status, setStatus] = useState<CallStatus | null>(null);
  const [summary, setSummary] = useState<CallStatus | null>(null);
  const [history, setHistory] = useState<CallHistoryItem[]>([]);
  const [refreshingSummary, setRefreshingSummary] = useState(false);
  const [copiedCrmNote, setCopiedCrmNote] = useState(false);
  const [coachingTips, setCoachingTips] = useState<CoachingTip[]>([]);
  const [liveTranscript, setLiveTranscript] = useState<LiveTranscriptEntry[]>([]);
  const [coachingPanelOpen, setCoachingPanelOpen] = useState(true);
  const [pendingCoachingTips, setPendingCoachingTips] = useState(0);
  const [wsConnected, setWsConnected] = useState(false);
  const [callInsights, setCallInsights] = useState<CallInsights | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const coachingPanelOpenRef = useRef(true);

  const isTerminal = useMemo(
    () => ["completed", "ended", "done", "failed", "canceled"].includes((status?.status || "").toLowerCase()),
    [status?.status]
  );

  const objectionSummary = summary?.objection_summary;
  const objectionItems = objectionSummary?.objections || [];
  const crmNote = summary?.crm_note || "";
  const automationSuggestions =
    summary?.automation_suggestions ||
    summary?.automation_followups ||
    summary?.follow_up_actions ||
    [];

  useEffect(() => {
    coachingPanelOpenRef.current = coachingPanelOpen;
    if (coachingPanelOpen) {
      setPendingCoachingTips(0);
    }
  }, [coachingPanelOpen]);

  const normalizeTranscriptEntry = useCallback(
    (entry: { role?: string; text?: string; timestamp?: string }): LiveTranscriptEntry | null => {
      const text = (entry?.text || "").trim();
      if (!text) return null;
      return {
        role: entry?.role || "unknown",
        text,
        timestamp: entry?.timestamp || new Date().toISOString(),
      };
    },
    []
  );

  const syncLiveTranscript = useCallback(
    (entries: Array<{ role?: string; text?: string; timestamp?: string }> | undefined) => {
      if (!Array.isArray(entries)) return;
      const normalized = entries
        .map((entry) => normalizeTranscriptEntry(entry))
        .filter((entry): entry is LiveTranscriptEntry => Boolean(entry));
      setLiveTranscript(normalized);
    },
    [normalizeTranscriptEntry]
  );

  const appendLiveTranscript = useCallback(
    (entry: { role?: string; text?: string; timestamp?: string }) => {
      const normalized = normalizeTranscriptEntry(entry);
      if (!normalized) return;
      setLiveTranscript((current) => {
        const last = current[current.length - 1];
        if (last && last.role === normalized.role && last.text === normalized.text) {
          return [...current.slice(0, -1), normalized];
        }
        return [...current, normalized].slice(-40);
      });
    },
    [normalizeTranscriptEntry]
  );

  const loadCallInsights = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/call_insights`, {
        headers: getAuthHeaders(),
        params: { limit: 10 },
      });
      setCallInsights(response.data);
    } catch {
      setCallInsights(null);
    }
  }, []);

  const fetchSummary = useCallback(async (targetCallId?: string) => {
    setRefreshingSummary(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/get_last_summary`, {
        params: targetCallId ? { call_id: targetCallId } : undefined,
        headers: getAuthHeaders(),
      });
      setSummary(response.data);
      setCopiedCrmNote(false);
      void loadCallInsights();
      toast.success("Call summary refreshed");
    } catch (error: any) {
      const message = error?.response?.data?.detail || error?.message || "Failed to fetch call summary";
      toast.error(message);
    } finally {
      setRefreshingSummary(false);
    }
  }, [loadCallInsights]);

  useEffect(() => {
    if (!callId || !status?.status) return;

    setHistory((current) => {
      const next = current.filter((item) => item.callId !== callId);
      return [
        {
          callId,
          phoneNumber: phoneNumber || status.phone_number || "",
          status: status.status || "unknown",
          startedAt: status.started_at || new Date().toISOString(),
          summary: summary?.summary,
        },
        ...next,
      ].slice(0, 5);
    });
  }, [callId, status?.status, status?.started_at, summary?.summary, phoneNumber, status?.phone_number]);

  useEffect(() => {
    void loadCallInsights();
  }, [loadCallInsights]);

  // Auto-load proposal + company context for the call agent
  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/admin/call_context`, { headers: getAuthHeaders() });
        const ctx = response.data?.context || "";
        setContext(ctx || "No proposal context available. Upload and generate a proposal first.");
      } catch {
        setContext("Could not load proposal context.");
      }
    })();
  }, []);

  useEffect(() => {
    if (!callId) return;

    let active = true;
    const pollStatus = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/admin/call_status`, {
          params: { call_id: callId },
          headers: getAuthHeaders(),
        });
        if (!active) return;
        setStatus(response.data);
        syncLiveTranscript(response.data?.live_transcript);

        const normalized = (response.data?.status || "").toLowerCase();
        if (["completed", "ended", "done", "failed", "canceled"].includes(normalized)) {
          await fetchSummary(callId);
          window.clearInterval(interval);
        }
      } catch {
        if (active) {
          setStatus((current) => current || { call_id: callId, status: "unknown" });
        }
      }
    };

    pollStatus();
    const interval = window.setInterval(pollStatus, 5000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [callId, fetchSummary, syncLiveTranscript]);

  const copyCrmNote = async () => {
    if (!crmNote.trim()) {
      toast.error("No CRM note available to copy");
      return;
    }

    try {
      await navigator.clipboard.writeText(crmNote);
      setCopiedCrmNote(true);
      toast.success("CRM note copied");
      window.setTimeout(() => setCopiedCrmNote(false), 2000);
    } catch {
      toast.error("Could not copy CRM note");
    }
  };

  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  const startCoaching = (nextCallId: string) => {
    wsRef.current?.close();
    const wsUrl = `${API_BASE_URL.replace("http", "ws")}/ws/coaching/${nextCallId}`;
    const ws = new WebSocket(wsUrl);
    ws.onopen = () => setWsConnected(true);
    ws.onmessage = (event) => {
      try {
        const payload: CoachingSocketPayload = JSON.parse(event.data);
        if ("event" in payload && payload.event === "transcript" && payload.transcript) {
          appendLiveTranscript(payload.transcript);
          return;
        }

        const tip = "event" in payload && payload.event === "coaching_tip" ? payload.tip : payload;
        if (tip && "type" in tip && tip.type !== "none") {
          setCoachingTips((prev) => [{ ...tip, timestamp: new Date().toISOString() }, ...prev]);
          if (!coachingPanelOpenRef.current) {
            setPendingCoachingTips((current) => current + 1);
          }
        }
      } catch { /* ignore malformed messages */ }
    };
    ws.onclose = () => setWsConnected(false);
    ws.onerror = () => setWsConnected(false);
    wsRef.current = ws;
  };

  const callUser = async () => {
    const raw = phoneNumber.trim();
    if (!raw) {
      toast.error("Enter a phone number");
      return;
    }

    // Auto-add + prefix so users don't have to type it
    const normalized = raw.startsWith("+") ? raw : `+${raw}`;

    setLoading(true);
    setStatus(null);
    setSummary(null);
    setCoachingTips([]);
    setLiveTranscript([]);
    setCoachingPanelOpen(true);
    setPendingCoachingTips(0);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/admin/call`,
        {
          phone_number: normalized,
          script: script.trim(),
          context: context.trim(),
        },
        { headers: getAuthHeaders() }
      );

      const nextCallId = response.data?.call_id || response.data?.raw?.id || null;
      setCallId(nextCallId);
      setStatus(response.data);
      toast.success(nextCallId ? `Call initiated: ${nextCallId}` : "Call initiated");
      if (nextCallId) {
        startCoaching(nextCallId);
      } else {
        await fetchSummary();
      }
    } catch (error: any) {
      const detail = error?.response?.data?.detail;
      const status = error?.response?.status;
      if (status === 400) {
        toast.error(detail || "Invalid request — check phone number and Twilio config");
      } else if (status === 401 || status === 403) {
        toast.error("Not signed in — please log in first");
      } else if (status === 502) {
        toast.error(detail || "VAPI rejected the call — check your Twilio credentials");
      } else if (status === 503) {
        toast.error("Could not reach VAPI — check your internet connection");
      } else {
        toast.error(detail || error?.message || "Call failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-full w-full max-w-7xl flex-col gap-6 px-4 py-6 pb-20 md:pb-6 text-slate-950">
      <section className="rounded-[28px] border-2 border-black bg-[linear-gradient(135deg,#E4F2FF_0%,#D7FFD8_100%)] p-6 shadow-[10px_10px_0_#000]">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-black uppercase tracking-[0.25em] text-sky-800">Agent Calls</p>
          <h1 className="text-4xl font-black leading-tight">Start a local voice call and track its status live.</h1>
          <p className="max-w-2xl text-sm font-medium text-slate-700">
            The backend returns a real call id now, so the UI can poll status and show the latest summary once the call
            finishes.
          </p>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-6">
          <div className="rounded-[28px] border-2 border-black bg-white p-5 shadow-[8px_8px_0_#000]">
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-black uppercase tracking-[0.2em]">Phone number</label>
                <Input
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91XXXXXXXXXX  (or 91XXXXXXXXXX — + added automatically)"
                  type="tel"
                  className="border-2 border-black bg-[#FFFDF7] font-medium shadow-[4px_4px_0_#000] focus-visible:ring-0"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-black uppercase tracking-[0.2em]">Call script</label>
                <Textarea
                  value={script}
                  onChange={(e) => setScript(e.target.value)}
                  rows={8}
                  className="min-h-[220px] border-2 border-black bg-[#FFFDF7] font-medium shadow-[4px_4px_0_#000] focus-visible:ring-0"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-black uppercase tracking-[0.2em]">Context</label>
                <Textarea
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  rows={4}
                  className="min-h-[120px] border-2 border-black bg-[#FFFDF7] font-medium shadow-[4px_4px_0_#000] focus-visible:ring-0"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={callUser}
                  disabled={loading}
                  className="border-2 border-black bg-fuchsia-300 px-5 py-2 font-black text-black shadow-[4px_4px_0_#000] transition-transform hover:translate-x-0.5 hover:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? "Starting..." : "Give a call"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fetchSummary(callId || undefined)}
                  disabled={refreshingSummary}
                  className="border-2 border-black bg-white px-5 py-2 font-black text-black shadow-[4px_4px_0_#000]"
                >
                  {refreshingSummary ? "Refreshing..." : "Refresh summary"}
                </Button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border-2 border-black bg-white p-4 shadow-[6px_6px_0_#000]">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Call id</p>
              <p className="mt-2 break-all text-sm font-black">{callId || "waiting"}</p>
            </div>
            <div className="rounded-[24px] border-2 border-black bg-white p-4 shadow-[6px_6px_0_#000]">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Status</p>
              <p className="mt-2 text-sm font-black uppercase tracking-[0.15em] text-sky-700">
                {status?.status || "idle"}
              </p>
            </div>
            <div className="rounded-[24px] border-2 border-black bg-white p-4 shadow-[6px_6px_0_#000]">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Duration</p>
              <p className="mt-2 text-sm font-black">{status?.duration_seconds ? `${status.duration_seconds}s` : "pending"}</p>
            </div>
          </div>

          {status && (
            <div className="rounded-[28px] border-2 border-black bg-[#FFF5DA] p-5 shadow-[8px_8px_0_#000]">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-900">Live status</p>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border-2 border-black bg-white p-4 shadow-[4px_4px_0_#000]">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Phone</p>
                  <p className="mt-1 text-sm font-medium">{status.phone_number || phoneNumber || "unknown"}</p>
                  <p className="mt-3 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Started</p>
                  <p className="mt-1 text-sm font-medium">{formatTime(status.started_at)}</p>
                  <p className="mt-3 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Ended</p>
                  <p className="mt-1 text-sm font-medium">{formatTime(status.ended_at)}</p>
                </div>
                <div className="rounded-2xl border-2 border-black bg-white p-4 shadow-[4px_4px_0_#000]">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">State</p>
                  <p className="mt-1 text-2xl font-black uppercase tracking-[0.1em] text-slate-900">
                    {status.status || "unknown"}
                  </p>
                  <p className="mt-3 text-sm font-medium text-slate-700">
                    {isTerminal
                      ? "The call has finished. Refresh the summary panel to pull the latest result."
                      : "The call is still in progress. The backend will keep this status fresh through polling."}
                  </p>
                </div>
              </div>
            </div>
          )}

          <section className="rounded-[28px] border-2 border-black bg-[#E0F2FE] p-5 shadow-[8px_8px_0_#000]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-sky-900">Live transcript</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  This feed is driven by live webhook transcript chunks. The post-call summary remains separate.
                </p>
              </div>
              <span className="rounded-full border-2 border-black bg-white px-3 py-1 text-xs font-black uppercase tracking-[0.2em] shadow-[3px_3px_0_#000]">
                {liveTranscript.length} event{liveTranscript.length === 1 ? "" : "s"}
              </span>
            </div>
            <div className="mt-4 max-h-[340px] space-y-3 overflow-y-auto">
              {liveTranscript.length ? (
                liveTranscript.slice(-12).map((entry, index) => (
                  <div
                    key={`${entry.timestamp}-${entry.role}-${index}`}
                    className={`rounded-2xl border-2 border-black px-4 py-3 shadow-[4px_4px_0_#000] ${
                      entry.role === "customer" || entry.role === "user" || entry.role === "human"
                        ? "bg-white"
                        : "bg-[#F5F3FF]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">{entry.role}</span>
                      <span className="text-xs font-semibold text-slate-500">{formatTime(entry.timestamp)}</span>
                    </div>
                    <p className="mt-2 text-sm font-medium leading-6 text-slate-800">{entry.text}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-black bg-white p-4 text-sm font-medium text-slate-500">
                  No live transcript yet. Start a call and wait for transcript chunks to arrive.
                </div>
              )}
            </div>
          </section>
        </section>

        <aside className="space-y-6">
          <section className="rounded-[28px] border-2 border-black bg-[#DCFCE7] p-5 shadow-[8px_8px_0_#000]">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-900">Post-call summary</p>
            <div className="mt-4 rounded-2xl border-2 border-black bg-white p-4 shadow-[4px_4px_0_#000]">
              {summary ? (
                <>
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Customer</p>
                  <p className="mt-1 text-sm font-medium">{summary?.customer?.name || summary?.phone_number || "unknown"}</p>
                  <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Summary</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-800">
                    {summary.summary || "No summary available yet."}
                  </p>

                  {(objectionSummary || objectionItems.length > 0) && (
                    <>
                      <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Objection summary</p>
                      {objectionSummary?.summary_text && (
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">{objectionSummary.summary_text}</p>
                      )}
                      {summary?.risk_level && (
                        <div className="mt-2 inline-flex rounded-full border-2 border-black bg-[#FDE68A] px-3 py-1 text-xs font-black uppercase tracking-[0.18em]">
                          Risk: {summary.risk_level}
                        </div>
                      )}
                      {!!objectionItems.length && (
                        <div className="mt-2 space-y-2">
                          {objectionItems.map((item, index) => (
                            <div key={`${item.label || item.type || "objection"}-${index}`} className="rounded-xl border-2 border-black bg-[#FFFDF7] px-3 py-2 text-sm font-medium leading-6 shadow-[3px_3px_0_#000]">
                              <div className="font-black">{item.label || item.type || "Objection"}</div>
                              {item.evidence && <div className="mt-1 text-slate-700">{item.evidence}</div>}
                            </div>
                          ))}
                        </div>
                      )}
                      {!!summary?.buying_signals?.length && (
                        <div className="mt-3 space-y-2">
                          <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Buying signals</p>
                          {summary.buying_signals.map((signal, index) => (
                            <div key={`${signal.label || signal.type || "signal"}-${index}`} className="rounded-xl border-2 border-black bg-[#ECFCCB] px-3 py-2 text-sm font-medium leading-6 shadow-[3px_3px_0_#000]">
                              <div className="font-black">{signal.label || signal.type || "Signal"}</div>
                              {signal.evidence && <div className="mt-1 text-slate-700">{signal.evidence}</div>}
                            </div>
                          ))}
                        </div>
                      )}
                      {!!summary?.open_questions?.length && (
                        <div className="mt-3 space-y-2">
                          <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Open questions</p>
                          {summary.open_questions.map((question, index) => (
                            <div key={`${question}-${index}`} className="rounded-xl border-2 border-black bg-[#E0F2FE] px-3 py-2 text-sm font-medium leading-6 shadow-[3px_3px_0_#000]">
                              {question}
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}

                  {crmNote && (
                    <>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">CRM note</p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={copyCrmNote}
                          className="border-2 border-black bg-white px-3 py-1 text-xs font-black uppercase tracking-[0.15em] shadow-[3px_3px_0_#000]"
                        >
                          {copiedCrmNote ? "Copied" : "Copy note"}
                        </Button>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">{crmNote}</p>
                    </>
                  )}

                  {!!automationSuggestions.length && (
                    <>
                      <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Automation follow-up</p>
                      <div className="mt-2 space-y-2">
                        {automationSuggestions.map((suggestion, index) => {
                          const label =
                            typeof suggestion === "string"
                              ? suggestion
                              : [suggestion.title, suggestion.description, suggestion.action].filter(Boolean).join(" - ");

                          return (
                            <div
                              key={`${index}-${label}`}
                              className="rounded-xl border-2 border-black bg-[#FFFDF7] px-3 py-2 text-sm font-medium leading-6 shadow-[3px_3px_0_#000]"
                            >
                              {label || "Follow-up suggestion available"}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {summary?.recommended_next_step && (
                    <>
                      <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Recommended next step</p>
                      <div className="mt-2 rounded-xl border-2 border-black bg-[#FDE68A] px-3 py-2 text-sm font-black leading-6 shadow-[3px_3px_0_#000]">
                        {summary.recommended_next_step}
                      </div>
                    </>
                  )}

                  {!!summary.key_points?.length && (
                    <>
                      <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Key points</p>
                      <ul className="mt-2 space-y-2 text-sm font-medium text-slate-800">
                        {summary.key_points.map((point: string, index: number) => (
                          <li key={`${point}-${index}`} className="rounded-xl border-2 border-black bg-[#FFFDF7] px-3 py-2 shadow-[3px_3px_0_#000]">
                            {point}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {!!summary.transcript && (
                    <>
                      <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Final transcript</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">{summary.transcript}</p>
                    </>
                  )}

                  {summary.recording_url && (
                    <a
                      href={summary.recording_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex rounded-xl border-2 border-black bg-lime-300 px-4 py-2 text-sm font-black shadow-[3px_3px_0_#000]"
                    >
                      Open recording
                    </a>
                  )}
                </>
              ) : (
                <p className="text-sm font-medium text-slate-700">
                  The final call summary appears here after the call completes. Use the refresh button once the backend has
                  a finished result.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-[28px] border-2 border-black bg-[#DBEAFE] p-5 shadow-[8px_8px_0_#000]">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-sky-900">Call intelligence</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border-2 border-black bg-white p-3 shadow-[4px_4px_0_#000]">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Recent calls</p>
                <p className="mt-2 text-2xl font-black">{callInsights?.total_calls ?? 0}</p>
              </div>
              <div className="rounded-2xl border-2 border-black bg-white p-3 shadow-[4px_4px_0_#000]">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Avg duration</p>
                <p className="mt-2 text-2xl font-black">{callInsights?.average_duration_seconds ? `${callInsights.average_duration_seconds}s` : "0s"}</p>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Top objections</div>
              {callInsights?.top_objections?.length ? (
                callInsights.top_objections.slice(0, 3).map((item) => (
                  <div key={item.label} className="rounded-xl border-2 border-black bg-white px-3 py-2 text-sm font-medium shadow-[3px_3px_0_#000]">
                    <div className="font-black text-slate-950">{item.label || "Unknown"}</div>
                    <div className="text-xs text-slate-500">{item.count || 0} mentions</div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border-2 border-dashed border-black bg-white px-3 py-3 text-sm font-medium text-slate-500">
                  No call insights yet.
                </div>
              )}
            </div>
          </section>

          <section className="rounded-[28px] border-2 border-black bg-[#FDE2FF] p-5 shadow-[8px_8px_0_#000]">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-fuchsia-900">Recent calls</p>
            <div className="mt-4 space-y-3">
              {history.length ? (
                history.map((item) => (
                  <div key={item.callId} className="rounded-2xl border-2 border-black bg-white p-3 shadow-[4px_4px_0_#000]">
                    <div className="flex items-center justify-between gap-3">
                      <p className="break-all text-xs font-black uppercase tracking-[0.15em] text-slate-500">{item.callId}</p>
                      <span className="rounded-full border-2 border-black bg-yellow-300 px-2 py-1 text-[10px] font-black uppercase">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-medium">{item.phoneNumber}</p>
                    <p className="mt-1 text-xs text-slate-600">{formatTime(item.startedAt)}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm font-medium text-slate-700">No calls yet. Start one to populate the history.</p>
              )}
            </div>
          </section>
        </aside>

        {callId && (
          <div className="w-full xl:w-80 rounded-[28px] border-2 border-black bg-white p-5 shadow-[8px_8px_0_#000] xl:col-span-1 xl:row-start-1 xl:row-end-3">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-900">Live Coaching</p>
                <span className={`h-2 w-2 rounded-full ${wsConnected ? "bg-green-500" : "bg-gray-400"}`} />
                <span className="text-xs text-slate-500">{wsConnected ? "connected" : "idle"}</span>
              </div>
              <div className="flex items-center gap-2">
                {pendingCoachingTips > 0 ? (
                  <span className="rounded-full border-2 border-black bg-amber-200 px-2 py-1 text-[10px] font-black uppercase tracking-[0.2em]">
                    {pendingCoachingTips} new
                  </span>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCoachingPanelOpen((current) => !current)}
                  className="border-2 border-black bg-white px-3 py-1 text-xs font-black uppercase tracking-[0.15em] shadow-[3px_3px_0_#000]"
                >
                  {coachingPanelOpen ? "Collapse" : "Open"}
                </Button>
              </div>
            </div>
            {!coachingPanelOpen ? (
              <div className="rounded-2xl border-2 border-dashed border-black bg-[#FFFDF7] p-4 text-sm font-medium text-slate-700">
                Coaching is minimized. Keep the panel collapsed while you focus on the conversation.
                {pendingCoachingTips > 0 ? ` ${pendingCoachingTips} new tip${pendingCoachingTips === 1 ? "" : "s"} waiting.` : " New tips will badge here."}
              </div>
            ) : null}

            {coachingPanelOpen && coachingTips.length === 0 && (
              <p className="text-sm font-medium text-slate-500">Listening for coaching opportunities…</p>
            )}

            <div className={`${coachingPanelOpen ? "space-y-3 overflow-y-auto max-h-[600px]" : "hidden"}`}>
              {coachingTips.map((tip, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl border-2 border-black shadow-[3px_3px_0_#000] border-l-4 ${
                    tip.type === "objection"
                      ? "border-l-red-500 bg-red-50"
                      : tip.type === "signal"
                      ? "border-l-green-500 bg-green-50"
                      : tip.type === "question"
                      ? "border-l-blue-500 bg-blue-50"
                      : "border-l-yellow-500 bg-yellow-50"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-black uppercase">{tip.type}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-bold ${
                      tip.urgency === "high"
                        ? "bg-red-200 text-red-800"
                        : tip.urgency === "medium"
                        ? "bg-yellow-200 text-yellow-800"
                        : "bg-gray-200 text-gray-800"
                    }`}>{tip.urgency ?? "low"}</span>
                  </div>
                  <p className="text-sm font-medium">{tip.detected ?? "Detection pending"}</p>
                  <p className="text-sm text-slate-600 mt-1">{tip.suggested_response ?? ""}</p>
                  {tip.relevant_document && (
                    <p className="text-xs text-slate-500 mt-1">Ref: {tip.relevant_document}</p>
                  )}
                  <button
                    onClick={() => navigator.clipboard.writeText(tip.suggested_response ?? "")}
                    className="text-xs text-indigo-600 mt-1 hover:underline"
                  >
                    Copy tip
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
