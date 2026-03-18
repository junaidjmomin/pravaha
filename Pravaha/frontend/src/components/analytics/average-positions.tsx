import { cn } from "@/lib/utils";
import LineChart from "@/components/charts/line-chart";
import { LuTrendingUp } from "react-icons/lu";

const AveragePositions = ({ className, analytics, ...props }: any) => {
  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "20px 24px 12px", borderBottom: "2px solid #F0F0E8" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Average Positions
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "3px 8px", backgroundColor: "#EEF2FF", border: "1.5px solid #1A1A1A", borderRadius: "9999px" }}>
            <LuTrendingUp size={11} style={{ color: "#6366F1" }} />
            <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#6366F1" }}>LIVE</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
          <span style={{ fontSize: "2rem", fontWeight: 800, color: "#1A1A1A", lineHeight: 1.1 }}>{analytics?.avgCount ?? "—"}</span>
          <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "#6B7280" }}>{analytics?.avgPos ?? ""}</span>
        </div>
      </div>
      <div style={{ padding: "0 8px 8px" }}>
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
