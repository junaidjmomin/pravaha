"use client";
import { cn } from "@/lib/utils";
import { LuFileText, LuEye, LuUsers, LuMessageSquare, LuTrendingUp } from "react-icons/lu";
import ActionlessLineChart from "@/components/charts/actionless-line-chart";

interface ProposalEngagementData {
  sent: number;
  totalViews: number;
  uniqueBuyers: number;
  avgQuestions: number;
  trend: number[];
}

const ProposalEngagement = ({
  className,
  analytics,
  ...props
}: {
  className?: string;
  analytics?: ProposalEngagementData;
  [key: string]: any;
}) => {
  const stats = [
    { icon: LuFileText, label: "Proposals Sent", value: analytics?.sent ?? 0, color: "#6366F1", bg: "#EEF2FF" },
    { icon: LuEye, label: "Total Views", value: analytics?.totalViews ?? 0, color: "#FF6B9D", bg: "#FFF0F6" },
    { icon: LuUsers, label: "Unique Buyers", value: analytics?.uniqueBuyers ?? 0, color: "#22C55E", bg: "#F0FFF4" },
    { icon: LuMessageSquare, label: "Avg Questions", value: analytics?.avgQuestions ?? 0, color: "#F59E0B", bg: "#FFFBEB" },
  ];

  return (
    <div
      className={cn(className)}
      style={{
        backgroundColor: "#FFFFFF",
        border: "2px solid #1A1A1A",
        borderRadius: "16px",
        boxShadow: "4px 4px 0px #1A1A1A",
        overflow: "hidden",
      }}
      {...props}
    >
      <div
        style={{
          padding: "24px 24px 16px",
          borderBottom: "2px solid #F0F0E8",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "40px", height: "40px", backgroundColor: "#EEF2FF", border: "2px solid #1A1A1A", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "2px 2px 0px rgba(99, 102, 241, 0.1)" }}>
            <LuTrendingUp size={20} style={{ color: "#6366F1" }} />
          </div>
          <span style={{ fontWeight: 800, fontSize: "1.125rem", color: "#1A1A1A" }}>
            Proposal Engagement
          </span>
        </div>
        <span
          style={{
            padding: "6px 12px",
            backgroundColor: "#EEF2FF",
            border: "2px solid #1A1A1A",
            borderRadius: "12px",
            fontSize: "0.7rem",
            fontWeight: 800,
            color: "#6366F1",
            boxShadow: "1px 1px 0px rgba(99, 102, 241, 0.1)"
          }}
        >
          7-DAY
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: "1px",
          backgroundColor: "#E8E8E0",
          borderBottom: "2px solid #F0F0E8",
        }}
      >
        {stats.map(({ icon: Icon, label, value, color, bg }) => (
          <div
            key={label}
            style={{
              backgroundColor: "#FFFFFF",
              padding: "18px 20px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                backgroundColor: bg,
                border: "2px solid #1A1A1A",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "1px 1px 0px rgba(26, 26, 26, 0.1)"
              }}
            >
              <Icon size={18} style={{ color }} />
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "#1A1A1A", lineHeight: 1 }}>
              {value}
            </div>
            <div
              style={{
                fontSize: "0.7rem",
                fontWeight: 700,
                color: "#9CA3AF",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              {label}
            </div>
          </div>
        ))}
      </div>

      {analytics?.trend && analytics.trend.length > 0 && (
        <div style={{ padding: "12px 8px" }}>
          <ActionlessLineChart
            height={70}
            colors={["#6366F1"]}
            strokeWidth={2}
            chartSeries={[{ name: "Views", data: analytics.trend }]}
          />
        </div>
      )}
    </div>
  );
};

export default ProposalEngagement;
