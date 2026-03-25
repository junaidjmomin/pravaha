import { cn } from "@/lib/utils";
import LineChart from "@/components/charts/line-chart";
import { LuTrendingUp } from "react-icons/lu";

const AveragePositions = ({ className, analytics, ...props }: any) => {
  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "16px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "24px 24px 16px", borderBottom: "2px solid #F0F0E8" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Average Positions
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "5px 12px", backgroundColor: "#EEF2FF", border: "2px solid #1A1A1A", borderRadius: "12px", boxShadow: "2px 2px 0px rgba(99, 102, 241, 0.1)" }}>
            <LuTrendingUp size={12} style={{ color: "#6366F1" }} />
            <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366F1" }}>LIVE</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
          <span style={{ fontSize: "2.25rem", fontWeight: 800, color: "#1A1A1A", lineHeight: 1.1 }}>{analytics?.avgCount ?? "—"}</span>
          <span style={{ fontSize: "0.95rem", fontWeight: 600, color: "#9CA3AF" }}>{analytics?.avgPos ?? ""}</span>
        </div>
      </div>
      <div style={{ padding: "12px 8px 12px" }}>
        <LineChart
          colors={["#6366F1"]}
          chartSeries={[analytics?.chartSeries]}
          chartCategories={analytics?.chartCategories}
        />
      </div>
    </div>
  );
};

export default AveragePositions;
