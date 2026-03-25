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
        borderRadius: "14px",
        boxShadow: "4px 4px 0px #1A1A1A",
        overflow: "hidden",
      }}
      {...props}
    >
      <div
        style={{
          padding: "20px 24px 16px",
          borderBottom: "2px solid #F0F0E8",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <LuTrendingUp size={16} style={{ color: "#6366F1" }} />
          <span style={{ fontWeight: 800, fontSize: "1rem", color: "#1A1A1A" }}>
            Proposal Engagement
          </span>
        </div>
        <span
          style={{
            padding: "2px 8px",
            backgroundColor: "#EEF2FF",
            border: "1.5px solid #1A1A1A",
            borderRadius: "9999px",
            fontSize: "0.65rem",
            fontWeight: 800,
            color: "#6366F1",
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
          backgroundColor: "#F0F0E8",
          borderBottom: "2px solid #F0F0E8",
        }}
      >
        {stats.map(({ icon: Icon, label, value, color, bg }) => (
          <div
            key={label}
            style={{
              backgroundColor: "#FFFFFF",
              padding: "16px 20px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                backgroundColor: bg,
                border: "1.5px solid #1A1A1A",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon size={15} style={{ color }} />
            </div>
            <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#1A1A1A", lineHeight: 1 }}>
              {value}
            </div>
            <div
              style={{
                fontSize: "0.7rem",
                fontWeight: 700,
                color: "#6B7280",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {label}
            </div>
          </div>
        ))}
      </div>

      {analytics?.trend && analytics.trend.length > 0 && (
        <div style={{ padding: "4px 8px 8px" }}>
          <ActionlessLineChart
            height={60}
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
