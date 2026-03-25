"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { LuAlertTriangle, LuBarChart4, LuRefreshCw, LuSparkles } from "react-icons/lu";
import { API_BASE_URL, getAuthHeaders } from "@/lib/api";

type DailyBriefItem = {
  title?: string;
  detail?: string;
  count?: number | string;
  tone?: "risk" | "opportunity" | "neutral" | string;
};

type DailyBrief = {
  summary?: string;
  top_risks?: DailyBriefItem[];
  top_opportunities?: DailyBriefItem[];
  rep_alerts?: DailyBriefItem[];
  stats?: Array<{ label?: string; value?: string | number }>;
};

type Props = {
  className?: string;
};

const normalizeBrief = (data: any): DailyBrief => {
  if (!data) return {};
  if (data.summary || data.top_risks || data.top_opportunities) return data;
  if (data.brief) return data.brief;
  return {
    summary: typeof data === "string" ? data : data?.message,
  };
};

const toneStyles = (tone?: string) => {
  const value = (tone || "").toLowerCase();
  if (value.includes("risk")) return { bg: "#FEE2E2", fg: "#B91C1C", border: "#FCA5A5" };
  if (value.includes("opportunity")) return { bg: "#DCFCE7", fg: "#166534", border: "#86EFAC" };
  return { bg: "#E5E7EB", fg: "#374151", border: "#D1D5DB" };
};

export default function DailyBriefPanel({ className }: Props) {
  const [brief, setBrief] = useState<DailyBrief>({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/intelligence/daily_brief`, {
        headers: getAuthHeaders(),
      });
      setBrief(normalizeBrief(response.data));
    } catch (error: any) {
      setBrief({});
      toast.error(error?.response?.data?.detail || "Unable to load daily brief");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = brief.stats || [];
  const risks = brief.top_risks || [];
  const opportunities = brief.top_opportunities || [];
  const alerts = brief.rep_alerts || [];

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
      <div style={{ padding: "24px 24px 16px", borderBottom: "2px solid #F0F0E8", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "12px", border: "2px solid #1A1A1A", backgroundColor: "#FFF7ED", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "2px 2px 0px rgba(194, 65, 12, 0.1)" }}>
            <LuBarChart4 size={18} style={{ color: "#C2410C" }} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: "1.125rem", color: "#1A1A1A" }}>Manager Daily Brief</div>
            <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#9CA3AF" }}>What changed across your platform</div>
          </div>
        </div>
        <button
          onClick={load}
          style={{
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
            transition: "all 0.15s ease-out"
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(2px,2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "1px 1px 0px #1A1A1A"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(0,0)"; (e.currentTarget as HTMLElement).style.boxShadow = "3px 3px 0px #1A1A1A"; }}
        >
          <LuRefreshCw size={14} /> Refresh
        </button>
      </div>

      <div style={{ padding: "20px 20px 20px" }}>
        {loading ? (
          <div style={{ display: "grid", gap: "16px" }}>
            <div style={{ height: "80px", borderRadius: "12px", border: "2px dashed #D6D3D1", backgroundColor: "#FAFAF5" }} />
            <div style={{ height: "120px", borderRadius: "12px", border: "2px dashed #D6D3D1", backgroundColor: "#FAFAF5" }} />
          </div>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            <div style={{ padding: "16px", borderRadius: "14px", border: "2px solid #1A1A1A", backgroundColor: "#FAFAF5", boxShadow: "4px 4px 0px #1A1A1A" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                <LuSparkles size={16} style={{ color: "#6366F1" }} />
                <span style={{ fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#6366F1" }}>
                  Today&apos;s summary
                </span>
              </div>
              <p style={{ margin: 0, color: "#1A1A1A", fontSize: "0.95rem", lineHeight: 1.6, fontWeight: 500 }}>
                {brief.summary || "No daily brief is available yet. Once activity data is present, this panel will summarize the day for managers."}
              </p>
            </div>

            {stats.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "12px" }}>
                {stats.slice(0, 4).map((stat, index) => (
                  <div key={`${stat.label || index}`} style={{ padding: "14px", borderRadius: "12px", border: "2px solid #1A1A1A", backgroundColor: "#FFFFFF", boxShadow: "3px 3px 0px #1A1A1A" }}>
                    <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>
                      {stat.label || "Metric"}
                    </div>
                    <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#1A1A1A" }}>
                      {stat.value ?? "—"}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: "grid", gap: "16px" }}>
              <div style={{ padding: "16px", borderRadius: "14px", border: "2px solid #1A1A1A", backgroundColor: "#FFFFFF", boxShadow: "4px 4px 0px #1A1A1A" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
                  <LuAlertTriangle size={16} style={{ color: "#DC2626" }} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#DC2626" }}>
                    Top Risks
                  </span>
                </div>
                {risks.length ? risks.map((item, index) => {
                  const tone = toneStyles(item.tone || "risk");
                  return (
                    <div key={`${item.title || index}`} style={{ display: "flex", gap: "10px", padding: "12px", borderRadius: "12px", backgroundColor: tone.bg, border: `2px solid ${tone.border}`, marginBottom: index === risks.length - 1 ? 0 : "10px" }}>
                      <div style={{ width: "8px", height: "8px", borderRadius: "9999px", backgroundColor: tone.fg, marginTop: "5px", flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 800, color: "#1A1A1A", fontSize: "0.9rem" }}>{item.title || "Risk signal"}</div>
                        <div style={{ color: "#6B7280", fontSize: "0.825rem", lineHeight: 1.5 }}>{item.detail || "Review this item for follow-up."}</div>
                      </div>
                    </div>
                  );
                }) : (
                  <div style={{ color: "#9CA3AF", fontSize: "0.9rem", lineHeight: 1.6 }}>
                    No major risks surfaced yet.
                  </div>
                )}
              </div>

              <div style={{ padding: "16px", borderRadius: "14px", border: "2px solid #1A1A1A", backgroundColor: "#FFFFFF", boxShadow: "4px 4px 0px #1A1A1A" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
                  <LuSparkles size={16} style={{ color: "#059669" }} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#059669" }}>
                    Top Opportunities
                  </span>
                </div>
                {opportunities.length ? opportunities.map((item, index) => {
                  const tone = toneStyles(item.tone || "opportunity");
                  return (
                    <div key={`${item.title || index}`} style={{ display: "flex", gap: "10px", padding: "12px", borderRadius: "12px", backgroundColor: tone.bg, border: `2px solid ${tone.border}`, marginBottom: index === opportunities.length - 1 ? 0 : "10px" }}>
                      <div style={{ width: "8px", height: "8px", borderRadius: "9999px", backgroundColor: tone.fg, marginTop: "5px", flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 800, color: "#1A1A1A", fontSize: "0.9rem" }}>{item.title || "Opportunity signal"}</div>
                        <div style={{ color: "#6B7280", fontSize: "0.825rem", lineHeight: 1.5 }}>{item.detail || "This item is worth pursuing."}</div>
                      </div>
                    </div>
                  );
                }) : (
                  <div style={{ color: "#9CA3AF", fontSize: "0.9rem", lineHeight: 1.6 }}>
                    No opportunity items returned yet.
                  </div>
                )}
              </div>

              {alerts.length > 0 && (
                <div style={{ padding: "16px", borderRadius: "14px", border: "2px solid #1A1A1A", backgroundColor: "#EEF2FF", boxShadow: "4px 4px 0px #1A1A1A" }}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#4338CA", marginBottom: "12px" }}>
                    Rep Alerts
                  </div>
                  <div style={{ display: "grid", gap: "10px" }}>
                    {alerts.map((item, index) => (
                      <div key={`${item.title || index}`} style={{ padding: "12px", borderRadius: "12px", border: "2px solid #1A1A1A", backgroundColor: "#FFFFFF", boxShadow: "1px 1px 0px #1A1A1A" }}>
                        <div style={{ fontWeight: 800, color: "#1A1A1A", fontSize: "0.9rem" }}>{item.title || "Alert"}</div>
                        <div style={{ color: "#6B7280", fontSize: "0.825rem", lineHeight: 1.5 }}>{item.detail || "Follow up with the rep."}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
