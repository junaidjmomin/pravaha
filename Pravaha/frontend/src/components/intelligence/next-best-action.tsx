"use client";

import axios from "axios";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { LuArrowRight, LuCopy, LuRefreshCw, LuSparkles, LuTarget } from "react-icons/lu";
import { API_BASE_URL, getAuthHeaders } from "@/lib/api";

type RecentLead = {
  buyer_name?: string;
  proposal_title?: string;
  question_count?: number;
};

type TrackingEvent = {
  event?: string;
  notes?: string;
  created_at?: string;
};

type TrackingSummary = {
  actions_taken?: number;
  last_event?: TrackingEvent | null;
  follow_on_signals?: {
    views?: number;
    buyer_questions?: number;
    buyer_sessions?: number;
    calls?: number;
    sync_success?: number;
  };
};

type NextBestAction = {
  action_id?: string;
  rep_id?: string;
  deal_id?: string;
  action?: string;
  why?: string;
  urgency?: string;
  confidence?: number;
  source?: string;
  cta_label?: string;
  cta_href?: string;
  copy_text?: string;
  recent_leads?: RecentLead[];
  tracking?: TrackingSummary;
};

type PanelScope = "admin" | "chat";

type Props = {
  className?: string;
  scope?: PanelScope;
};

const urgencyTone = (urgency?: string) => {
  const value = (urgency || "").toLowerCase();
  if (value.includes("high")) return { label: "High", bg: "#FEE2E2", fg: "#B91C1C" };
  if (value.includes("medium")) return { label: "Medium", bg: "#FEF3C7", fg: "#B45309" };
  if (value.includes("low")) return { label: "Low", bg: "#DBEAFE", fg: "#1D4ED8" };
  return { label: urgency || "Ready", bg: "#EDE9FE", fg: "#6D28D9" };
};

const normalizeActions = (data: unknown): NextBestAction[] => {
  if (!data) return [];
  if (Array.isArray(data)) return data as NextBestAction[];
  if (typeof data === "object") {
    const payload = data as Record<string, unknown>;
    if (Array.isArray(payload.actions)) return payload.actions as NextBestAction[];
    if (payload.action || payload.why) return [payload as NextBestAction];
  }
  return [];
};

const formatDateTime = (value?: string) => (value ? new Date(value).toLocaleString() : "No tracked action yet");

const getBasePath = (scope: PanelScope) =>
  scope === "chat" ? `${API_BASE_URL}/chat` : `${API_BASE_URL}/admin/intelligence`;

export default function NextBestActionPanel({ className, scope = "admin" }: Props) {
  const [items, setItems] = useState<NextBestAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [tracking, setTracking] = useState(false);
  const router = useRouter();

  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    try {
      const response = await axios.get(`${getBasePath(scope)}/next_best_action`, {
        headers: getAuthHeaders(),
        params: refresh ? { refresh: true } : undefined,
      });
      setItems(normalizeActions(response.data));
    } catch (error: any) {
      setItems([]);
      toast.error(error?.response?.data?.detail || "Unable to load next-best actions");
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    void load();
  }, [load]);

  const trackEvent = async (
    item: NextBestAction,
    event: string,
    notes = "",
    metadata: Record<string, unknown> = {}
  ) => {
    setTracking(true);
    try {
      const response = await axios.post(
        `${getBasePath(scope)}/next_best_action/track`,
        {
          event,
          notes,
          metadata: {
            action_id: item.action_id,
            cta_href: item.cta_href,
            source: item.source,
            ...metadata,
          },
        },
        { headers: getAuthHeaders() }
      );
      const normalized = normalizeActions(response.data);
      if (normalized.length) {
        setItems(normalized);
      } else {
        await load();
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Unable to track next action");
    } finally {
      setTracking(false);
    }
  };

  const copyAction = async (item: NextBestAction) => {
    const text = item.copy_text || item.action;
    if (!text) {
      toast.error("No action text to copy");
      return;
    }
    await navigator.clipboard.writeText(text);
    toast.success("Action copied");
    await trackEvent(item, "copied", "Copied next-best action text", { copied_text: text });
  };

  const openWorkflow = async (item: NextBestAction) => {
    const href = item.cta_href || (scope === "chat" ? "/chat" : "/dashboard");
    await trackEvent(item, "opened_workflow", `Opened workflow ${href}`);
    router.push(href);
  };

  const trackingSummary = (item: NextBestAction) => {
    const summary = item.tracking;
    if (!summary) return null;
    const signals = summary.follow_on_signals || {};
    return (
      <div
        style={{
          marginTop: "12px",
          display: "grid",
          gap: "8px",
          padding: "12px",
          borderRadius: "12px",
          border: "2px solid #1A1A1A",
          backgroundColor: "#FFFFFF",
          boxShadow: "1px 1px 0px #1A1A1A",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <span style={metaBadgeStyle("#ECFDF5", "#047857")}>
            Actions taken: {summary.actions_taken ?? 0}
          </span>
          <span style={metaBadgeStyle("#EFF6FF", "#1D4ED8")}>Views: {signals.views ?? 0}</span>
          <span style={metaBadgeStyle("#FEF3C7", "#B45309")}>
            Buyer questions: {signals.buyer_questions ?? 0}
          </span>
          <span style={metaBadgeStyle("#F5F3FF", "#6D28D9")}>Calls: {signals.calls ?? 0}</span>
        </div>
        <div style={{ fontSize: "0.78rem", color: "#6B7280", fontWeight: 600 }}>
          Last tracked action: {summary.last_event?.event || "none"} • {formatDateTime(summary.last_event?.created_at)}
        </div>
      </div>
    );
  };

  return (
    <section
      className={className}
      style={{
        backgroundColor: "#FFFFFF",
        border: "2px solid #1A1A1A",
        borderRadius: "16px",
        boxShadow: "4px 4px 0px #1A1A1A",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "24px 24px 16px",
          borderBottom: "2px solid #F0F0E8",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              border: "2px solid #1A1A1A",
              backgroundColor: "#EEF2FF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "2px 2px 0px rgba(99, 102, 241, 0.1)",
            }}
          >
            <LuTarget size={18} style={{ color: "#6366F1" }} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: "1.125rem", color: "#1A1A1A" }}>Next Best Action</div>
            <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#9CA3AF" }}>
              {scope === "chat" ? "Recommended move for this rep session" : "AI-powered recommendations"}
            </div>
          </div>
        </div>
        <button onClick={() => void load(true)} style={actionButtonStyle} disabled={loading || tracking}>
          <LuRefreshCw size={14} /> Refresh
        </button>
      </div>

      <div style={{ padding: "20px" }}>
        {loading ? (
          <div style={{ display: "grid", gap: "16px" }}>
            <div
              style={{
                height: "100px",
                borderRadius: "12px",
                border: "2px dashed #D6D3D1",
                backgroundColor: "#FAFAF5",
              }}
            />
          </div>
        ) : items.length ? (
          <div style={{ display: "grid", gap: "16px" }}>
            {items.slice(0, 3).map((item, index) => {
              const tone = urgencyTone(item.urgency);
              return (
                <article
                  key={`${item.action_id || item.deal_id || item.rep_id || index}-${index}`}
                  style={{
                    border: "2px solid #1A1A1A",
                    borderRadius: "14px",
                    backgroundColor: index === 0 ? "#FAFAF5" : "#FFFFFF",
                    boxShadow: "4px 4px 0px #1A1A1A",
                    padding: "16px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "start",
                      justifyContent: "space-between",
                      gap: "12px",
                      marginBottom: "12px",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          marginBottom: "10px",
                          flexWrap: "wrap",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.7rem",
                            fontWeight: 800,
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            color: "#9CA3AF",
                          }}
                        >
                          Recommendation {index + 1}
                        </span>
                        <span
                          style={{
                            padding: "4px 10px",
                            borderRadius: "12px",
                            border: "2px solid #1A1A1A",
                            backgroundColor: tone.bg,
                            color: tone.fg,
                            fontSize: "0.7rem",
                            fontWeight: 800,
                            boxShadow: "1px 1px 0px rgba(26, 26, 26, 0.1)",
                          }}
                        >
                          {tone.label}
                        </span>
                      </div>
                      <h3
                        style={{
                          margin: 0,
                          fontSize: "1.05rem",
                          lineHeight: 1.35,
                          fontWeight: 800,
                          color: "#1A1A1A",
                        }}
                      >
                        {item.action || "Review the active deal and prepare the next follow-up"}
                      </h3>
                    </div>
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "12px",
                        border: "2px solid #1A1A1A",
                        backgroundColor: "#6366F1",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        boxShadow: "2px 2px 0px rgba(99, 102, 241, 0.2)",
                      }}
                    >
                      <LuSparkles size={16} />
                    </div>
                  </div>

                  <p style={{ margin: "0 0 12px", color: "#6B7280", fontSize: "0.9rem", lineHeight: 1.6, fontWeight: 500 }}>
                    {item.why || "The latest activity suggests this deal needs a timely follow-up to keep momentum moving."}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
                    {item.rep_id && <span style={metaBadgeStyle("#EEF2FF", "#4F46E5")}>Rep: {item.rep_id}</span>}
                    {item.deal_id && <span style={metaBadgeStyle("#FFF7ED", "#C2410C")}>Deal: {item.deal_id}</span>}
                    {typeof item.confidence === "number" && (
                      <span style={metaBadgeStyle("#ECFDF5", "#047857")}>
                        Confidence: {Math.round(item.confidence * 100)}%
                      </span>
                    )}
                  </div>

                  {item.recent_leads?.length ? (
                    <div style={{ marginBottom: "12px", display: "grid", gap: "8px" }}>
                      {item.recent_leads.slice(0, 2).map((lead, leadIndex) => (
                        <div
                          key={`${lead.buyer_name || leadIndex}-${leadIndex}`}
                          style={{
                            padding: "10px",
                            borderRadius: "12px",
                            border: "2px solid #1A1A1A",
                            backgroundColor: "#FFFFFF",
                            boxShadow: "1px 1px 0px #1A1A1A",
                          }}
                        >
                          <div style={{ fontWeight: 800, fontSize: "0.85rem", color: "#1A1A1A" }}>
                            {lead.buyer_name || "Buyer signal"}
                          </div>
                          <div style={{ fontSize: "0.8rem", color: "#6B7280" }}>
                            {lead.proposal_title || "Proposal"}
                            {typeof lead.question_count === "number" ? ` | ${lead.question_count} buyer questions` : ""}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {trackingSummary(item)}

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "12px" }}>
                    {item.cta_href ? (
                      <button type="button" onClick={() => void openWorkflow(item)} style={primaryButtonStyle}>
                        {item.cta_label || "Open workflow"} <LuArrowRight size={14} />
                      </button>
                    ) : null}
                    <button type="button" onClick={() => void copyAction(item)} style={actionButtonStyle} disabled={tracking}>
                      <LuCopy size={14} /> Copy
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div
            style={{
              border: "2px dashed #D6D3D1",
              borderRadius: "14px",
              backgroundColor: "#FAFAF5",
              padding: "20px",
            }}
          >
            <div style={{ fontWeight: 800, color: "#1A1A1A", marginBottom: "6px", fontSize: "0.95rem" }}>
              No action available yet
            </div>
            <div style={{ color: "#9CA3AF", fontSize: "0.9rem", lineHeight: 1.6 }}>
              The backend did not return a recommendation. This panel will populate once calls, proposals, or CRM
              activity are available.
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

const actionButtonStyle: CSSProperties = {
  padding: "10px 16px",
  backgroundColor: "#FFFFFF",
  color: "#1A1A1A",
  border: "2px solid #1A1A1A",
  borderRadius: "12px",
  fontWeight: 700,
  fontSize: "0.85rem",
  cursor: "pointer",
  boxShadow: "3px 3px 0px #1A1A1A",
  display: "flex",
  alignItems: "center",
  gap: "6px",
};

const primaryButtonStyle: CSSProperties = {
  ...actionButtonStyle,
  backgroundColor: "#111827",
  color: "#FFFFFF",
};

function metaBadgeStyle(backgroundColor: string, color: string): CSSProperties {
  return {
    padding: "4px 10px",
    borderRadius: "12px",
    border: "2px solid #1A1A1A",
    backgroundColor,
    color,
    fontSize: "0.7rem",
    fontWeight: 800,
    boxShadow: "1px 1px 0px rgba(26, 26, 26, 0.1)",
  };
}
