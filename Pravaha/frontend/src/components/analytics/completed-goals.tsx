import { cn } from "@/lib/utils";
import ActionlessAreaChart from "@/components/charts/actionless-area-chart";

const CompletedGoals = ({ className, analytics, ...props }: any) => {
  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "18px 20px 8px", borderBottom: "1.5px solid #F0F0E8" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
          <span style={{ fontSize: "1.5rem", fontWeight: 800, color: "#1A1A1A" }}>{analytics?.number}</span>
          <span style={{ padding: "2px 7px", backgroundColor: "#F0FFF4", border: "1.5px solid #1A1A1A", borderRadius: "9999px", fontSize: "0.65rem", fontWeight: 800, color: "#22C55E" }}>+2.5%</span>
        </div>
        <p style={{ fontSize: "0.72rem", fontWeight: 700, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.06em" }}>Completed Goals</p>
      </div>
      <div style={{ padding: "0 4px 4px" }}>
        <ActionlessAreaChart
          height={130}
          colors={["#6366F1"]}
          chartCategories={["Sat","Sun","Mon","Tue","Wed","Thu","Fri","Sat","Sun","Mon","Tue","Wed","Thu","Fri"]}
          chartSeries={[{ name: "Goals", data: analytics?.total }]}
        />
      </div>
    </div>
  );
};

export default CompletedGoals;
