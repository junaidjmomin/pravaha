"use client";
import Visitor from "@/components/analytics/visitor";
import Analytics from "@/components/analytics/analytics";
import CompletedGoals from "@/components/analytics/completed-goals";
import AveragePositions from "@/components/analytics/average-positions";
import CompletedRates from "@/components/analytics/completed-rates";
import SessionBrowser from "@/components/analytics/session-browser";
import SalesCountry from "@/components/analytics/sales-country";
import RecentLeads from "@/components/analytics/recent-leads";
import ToDoList from "@/components/analytics/to-do-list";
import ProposalEngagement from "@/components/analytics/proposal-engagement";
import NextBestActionPanel from "@/components/intelligence/next-best-action";
import DailyBriefPanel from "@/components/intelligence/daily-brief";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { API_BASE_URL, getAuthHeaders } from "@/lib/api";
import { LuFileText, LuZap, LuRefreshCw } from "react-icons/lu";

const StatBadge = ({ label, value, color }: { label: string; value: string | number; color: string }) => (
  <div style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", padding: "20px 24px" }}>
    <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>{label}</div>
    <div style={{ fontSize: "2rem", fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
  </div>
);

const Page = () => {
  const [analytics, setAnalytics] = useState<any>(undefined);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/analytics`, { headers: getAuthHeaders() });
      setAnalytics(response.data);
      toast.success("Analytics loaded");
    } catch (error: any) {
      if (error?.response?.status === 401) {
        router.push("/sign-in");
      } else {
        toast.error("Cannot fetch analytics data");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { void loadAnalytics(); }, [loadAnalytics]);

  const generateProposal = () => {
    toast.promise(
      axios.get(`${API_BASE_URL}/admin/generate_proposal`, { headers: getAuthHeaders() }),
      {
        loading: "Generating proposal with AI… this may take a moment.",
        success: "Proposal generated successfully! 🎉",
        error: "Failed to generate proposal. Please try again.",
      }
    );
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Page header */}
      <div style={{ marginBottom: "24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: "1.75rem", color: "#1A1A1A", margin: 0, lineHeight: 1.2 }}>Sales Dashboard</h1>
          <p style={{ color: "#6B7280", fontSize: "0.875rem", marginTop: "4px" }}>AI-powered insights for your sales team</p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={loadAnalytics}
            style={{ padding: "10px 16px", backgroundColor: "#FFFFFF", color: "#1A1A1A", border: "2px solid #1A1A1A", borderRadius: "10px", fontWeight: 700, fontSize: "0.875rem", cursor: "pointer", boxShadow: "3px 3px 0px #1A1A1A", display: "flex", alignItems: "center", gap: "6px", transition: "all 0.1s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(2px,2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "1px 1px 0px #1A1A1A"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(0,0)"; (e.currentTarget as HTMLElement).style.boxShadow = "3px 3px 0px #1A1A1A"; }}
          >
            <LuRefreshCw size={14} /> Refresh
          </button>
          <button
            onClick={generateProposal}
            style={{ padding: "10px 20px", backgroundColor: "#6366F1", color: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "10px", fontWeight: 800, fontSize: "0.9rem", cursor: "pointer", boxShadow: "4px 4px 0px #1A1A1A", display: "flex", alignItems: "center", gap: "8px", transition: "all 0.1s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(2px,2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "2px 2px 0px #1A1A1A"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(0,0)"; (e.currentTarget as HTMLElement).style.boxShadow = "4px 4px 0px #1A1A1A"; }}
          >
            <LuFileText size={16} /> Generate New Proposal
          </button>
        </div>
      </div>

      {loading && !analytics && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "300px", gap: "16px" }}>
          <div style={{ width: "56px", height: "56px", backgroundColor: "#6366F1", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <LuZap size={28} color="white" />
          </div>
          <div style={{ fontWeight: 700, color: "#6B7280" }}>Loading analytics…</div>
        </div>
      )}

      {analytics && (
        <div style={{ display: "grid", gap: "20px" }}>
          <div className="grid grid-cols-12 gap-5 w-full">
            <div className="col-span-12 lg:col-span-5" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px" }}>
                <StatBadge label="Proposals" value={analytics?.averagePos?.avgCount ?? "—"} color="#6366F1" />
                <StatBadge label="Proposal Views" value={analytics?.visitors?.total ?? "—"} color="#FF6B9D" />
              </div>
              <NextBestActionPanel />
            </div>

            <div className="col-span-12 lg:col-span-7" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px" }}>
                <StatBadge label="Conversion" value={analytics?.sales?.rate ?? "—"} color="#22C55E" />
                <StatBadge label="Active Leads" value={analytics?.users?.length ?? "—"} color="#FF6633" />
              </div>
              <DailyBriefPanel />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-5 w-full">
            <AveragePositions analytics={analytics.averagePos} className="col-span-12 lg:col-span-4" />
            <Analytics analytics={analytics.analytics} className="col-span-12 lg:col-span-8" />

            <Visitor analytics={analytics.visitors} className="col-span-12 lg:col-span-8" />
            <SessionBrowser analytics={analytics.sessionBrowser} className="col-span-12 lg:col-span-4" />

            <div className="col-span-12 lg:col-span-4" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <CompletedGoals analytics={analytics.sales} className="" />
              <CompletedRates analytics={analytics.sales} className="" />
            </div>
            <SalesCountry analytics={analytics.sales} className="col-span-12 lg:col-span-8" />

            <RecentLeads analytics={analytics.users} className="col-span-12 lg:col-span-8" />
            <div className="col-span-12 lg:col-span-4" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <ProposalEngagement analytics={analytics.proposalEngagement} />
              <ToDoList />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Page;
