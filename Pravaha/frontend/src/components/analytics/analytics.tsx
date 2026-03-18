"use client";
import { cn } from "@/lib/utils";
import LineChart from "@/components/charts/line-chart";

const Analytics = ({ className, analytics, ...props }: any) => {
  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "2px solid #F0F0E8", padding: "0 0 0 0" }}>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          {analytics?.details.map((item: any, ind: number) => (
            <div
              key={ind}
              style={{ padding: "18px 24px", borderRight: "1px solid #F0F0E8", cursor: "default" }}
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "#FAFAF5"}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"}
            >
              <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>{item.title}</p>
              <p style={{ fontSize: "1.5rem", fontWeight: 800, color: "#1A1A1A", lineHeight: 1.1 }}>{item.count}</p>
              <p style={{ fontSize: "0.78rem", fontWeight: 700, marginTop: "4px", color: item.result > 0 ? "#22C55E" : "#EF4444" }}>
                {item.result > 0 ? "+" : ""}{item.result}%
              </p>
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding: "8px 12px 8px 4px" }}>
        <LineChart
          height={300}
          colors={["#6366F1"]}
          chartSeries={analytics?.chartSeries}
          chartCategories={analytics?.chartCategories}
        />
      </div>
    </div>
  );
};

export default Analytics;
