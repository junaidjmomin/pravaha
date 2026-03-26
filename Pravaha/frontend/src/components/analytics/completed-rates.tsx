import { cn } from "@/lib/utils";
import { DivProps } from "react-html-props";
import ActionlessBarChart from "@/components/charts/actionless-bar-chart";

const CompletedRates = ({ className, analytics, ...props }: any) => {
  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "16px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "24px 24px 16px", borderBottom: "2px solid #F0F0E8" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <h6 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#1A1A1A", margin: 0 }}>{analytics?.number}</h6>
          <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "#22C55E", padding: "6px 12px", backgroundColor: "#F0FFF4", border: "2px solid #1A1A1A", borderRadius: "12px", boxShadow: "1px 1px 0px rgba(26, 26, 26, 0.1)" }}>
            {analytics?.smallNo}
          </span>
        </div>
        <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 }}>Completed Rates</p>
      </div>

      <div style={{ padding: "12px 0 12px" }}>
        <ActionlessBarChart
          height={110}
          colors={["#6366F1"]}
          chartCategories={["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"]}
          chartSeries={[{ name: "Tasks", data: analytics?.perday ?? [] }]}
        />
      </div>
    </div>
  );
};

export default CompletedRates;
