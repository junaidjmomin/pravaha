import { cn } from "@/lib/utils";
import ActionlessAreaChart from "@/components/charts/actionless-area-chart";

const CompletedGoals = ({ className, analytics, ...props }: any) => {
  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "16px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "24px 24px 12px", borderBottom: "2px solid #F0F0E8" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <span style={{ fontSize: "1.75rem", fontWeight: 800, color: "#1A1A1A" }}>{analytics?.number}</span>
          <span style={{ padding: "4px 10px", backgroundColor: "#F0FFF4", border: "2px solid #1A1A1A", borderRadius: "12px", fontSize: "0.7rem", fontWeight: 800, color: "#22C55E", boxShadow: "1px 1px 0px rgba(26, 26, 26, 0.1)" }}>+2.5%</span>
        </div>
        <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 }}>Completed Goals</p>
      </div>
      <div style={{ padding: "12px 8px 12px" }}>
        <ActionlessAreaChart
          height={140}
          colors={["#6366F1"]}
          chartCategories={["Sat","Sun","Mon","Tue","Wed","Thu","Fri","Sat","Sun","Mon","Tue","Wed","Thu","Fri"]}
          chartSeries={[{ name: "Goals", data: analytics?.total ?? [] }]}
        />
      </div>
    </div>
  );
};

export default CompletedGoals;
