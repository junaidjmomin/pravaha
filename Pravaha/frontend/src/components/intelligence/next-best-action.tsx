"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { LuArrowRight, LuRefreshCw, LuSparkles, LuTarget } from "react-icons/lu";
import { API_BASE_URL, getAuthHeaders } from "@/lib/api";

type NextBestAction = {
  rep_id?: string;
  deal_id?: string;
  action?: string;
  why?: string;
  urgency?: string;
  confidence?: number;
  source?: string;
};

type Props = {
  className?: string;
};

const urgencyTone = (urgency?: string) => {
  const value = (urgency || "").toLowerCase();
  if (value.includes("high")) return { label: "High", bg: "#FEE2E2", fg: "#B91C1C" };
  if (value.includes("medium")) return { label: "Medium", bg: "#FEF3C7", fg: "#B45309" };
  if (value.includes("low")) return { label: "Low", bg: "#DBEAFE", fg: "#1D4ED8" };
  return { label: urgency || "Ready", bg: "#EDE9FE", fg: "#6D28D9" };
};

const normalizeActions = (data: any): NextBestAction[] => {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.actions)) return data.actions;
  if (data.action || data.why) return [data];
  return [];
};

export default function NextBestActionPanel({ className }: Props) {
  const [items, setItems] = useState<NextBestAction[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/intelligence/next_best_action`, {
        headers: getAuthHeaders(),
      });
      setItems(normalizeActions(response.data));
    } catch (error: any) {
      setItems([]);
      toast.error(error?.response?.data?.detail || "Unable to load next-best actions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <section
      className={className}
      style={{
        backgroundColor: "#FFFFFF",
        border: "2px solid #1A1A1A",
        borderRadius: "14px",
        boxShadow: "4px 4px 0px #1A1A1A",
        overflow: "hidden",
      }}
    >
      <div style={{ padding: "18px 20px 16px", borderBottom: "1.5px solid #F0F0E8", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "10px", border: "2px solid #1A1A1A", backgroundColor: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <LuTarget size={15} style={{ color: "#6366F1" }} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: "1rem", color: "#1A1A1A" }}>Next Best Action</div>
            <div style={{ fontSize: "0.74rem", fontWeight: 600, color: "#6B7280" }}>What the rep should do next</div>
          </div>
        </div>
        <button
          onClick={load}
          style={{
            padding: "8px 12px",
            backgroundColor: "#FFFFFF",
            color: "#1A1A1A",
            border: "2px solid #1A1A1A",
            borderRadius: "10px",
            fontWeight: 700,
            fontSize: "0.8rem",
            cursor: "pointer",
            boxShadow: "3px 3px 0px #1A1A1A",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <LuRefreshCw size={14} /> Refresh
        </button>
      </div>

      <div style={{ padding: "16px 18px 18px" }}>
        {loading ? (
          <div style={{ display: "grid", gap: "12px" }}>
            <div style={{ height: "96px", borderRadius: "12px", border: "2px dashed #D6D3D1", backgroundColor: "#FAFAF5" }} />
            <div style={{ height: "72px", borderRadius: "12px", border: "2px dashed #D6D3D1", backgroundColor: "#FAFAF5" }} />
          </div>
        ) : items.length ? (
          <div style={{ display: "grid", gap: "12px" }}>
            {items.slice(0, 3).map((item, index) => {
              const tone = urgencyTone(item.urgency);
              return (
                <article
                  key={`${item.deal_id || item.rep_id || index}-${index}`}
                  style={{
                    border: "2px solid #1A1A1A",
                    borderRadius: "12px",
                    backgroundColor: index === 0 ? "#FAFAF5" : "#FFFFFF",
                    boxShadow: "3px 3px 0px #1A1A1A",
                    padding: "14px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between", gap: "12px" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "0.68rem", fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase", color: "#6B7280" }}>
                          Recommendation {index + 1}
                        </span>
                        <span style={{ padding: "2px 8px", borderRadius: "9999px", border: "1.5px solid #1A1A1A", backgroundColor: tone.bg, color: tone.fg, fontSize: "0.65rem", fontWeight: 800 }}>
                          {tone.label}
                        </span>
                      </div>
                      <h3 style={{ margin: 0, fontSize: "1rem", lineHeight: 1.35, fontWeight: 800, color: "#1A1A1A" }}>
                        {item.action || "Review the active deal and prepare the next follow-up"}
                      </h3>
                    </div>
                    <div style={{ width: "30px", height: "30px", borderRadius: "10px", border: "2px solid #1A1A1A", backgroundColor: "#6366F1", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <LuSparkles size={14} />
                    </div>
                  </div>

                  <p style={{ margin: "10px 0 0", color: "#4B5563", fontSize: "0.88rem", lineHeight: 1.55, fontWeight: 500 }}>
                    {item.why || "The latest activity suggests this deal needs a timely follow-up to keep momentum moving."}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
                    {item.rep_id && (
                      <span style={{ padding: "4px 8px", borderRadius: "9999px", border: "1.5px solid #1A1A1A", backgroundColor: "#EEF2FF", color: "#4F46E5", fontSize: "0.66rem", fontWeight: 800 }}>
                        Rep: {item.rep_id}
                      </span>
                    )}
                    {item.deal_id && (
                      <span style={{ padding: "4px 8px", borderRadius: "9999px", border: "1.5px solid #1A1A1A", backgroundColor: "#FFF7ED", color: "#C2410C", fontSize: "0.66rem", fontWeight: 800 }}>
                        Deal: {item.deal_id}
                      </span>
                    )}
                    {typeof item.confidence === "number" && (
                      <span style={{ padding: "4px 8px", borderRadius: "9999px", border: "1.5px solid #1A1A1A", backgroundColor: "#ECFDF5", color: "#047857", fontSize: "0.66rem", fontWeight: 800 }}>
                        Confidence: {Math.round(item.confidence * 100)}%
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div style={{ border: "2px dashed #D6D3D1", borderRadius: "12px", backgroundColor: "#FAFAF5", padding: "18px" }}>
            <div style={{ fontWeight: 800, color: "#1A1A1A", marginBottom: "4px" }}>No action available yet</div>
            <div style={{ color: "#6B7280", fontSize: "0.88rem", lineHeight: 1.5 }}>
              The backend did not return a recommendation. This panel will populate once calls, proposals, or CRM activity are available.
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
