"use client";
import { cn } from "@/lib/utils";
import LineChart from "@/components/charts/line-chart";

const Analytics = ({ className, analytics, ...props }: any) => {
  const safeSeries = (analytics?.chartSeries ?? []).map((s: any) => ({
    ...s,
    data: Array.isArray(s?.data) ? s.data : [],
  }));

  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "16px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "2px solid #F0F0E8", padding: "0" }}>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          {analytics?.details.map((item: any, ind: number) => (
            <div
              key={ind}
              style={{ padding: "20px 24px", borderRight: ind < analytics.details.length - 1 ? "1px solid #F0F0E8" : "none", cursor: "default" }}
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "#FAFAF5"}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"}
            >
              <p style={{ fontSize: "0.7rem", fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>{item.title}</p>
              <p style={{ fontSize: "1.75rem", fontWeight: 800, color: "#1A1A1A", lineHeight: 1.1, marginBottom: "4px" }}>{item.count}</p>
              <p style={{ fontSize: "0.8rem", fontWeight: 700, margin: 0, color: item.result > 0 ? "#22C55E" : "#EF4444" }}>
                {item.result > 0 ? "+" : ""}{item.result}%
              </p>
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding: "12px 12px 12px 4px" }}>
        <LineChart
          height={300}
          colors={["#6366F1"]}
          chartSeries={safeSeries}
          chartCategories={analytics?.chartCategories ?? []}
        />
      </div>
    </div>
  );
};

export default Analytics;
