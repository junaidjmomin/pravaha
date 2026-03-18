import { cn } from "@/lib/utils";
import ActionlessDonutChart from "@/components/charts/actionless-donut-chart";
import Chrome from "@/components/icons/chrome";
import Opera from "@/components/icons/opera";
import Yahoo from "@/components/icons/yahoo";

const SessionBrowser = ({ className, analytics, ...props }: any) => {
  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "20px 24px 8px", borderBottom: "1.5px solid #F0F0E8" }}>
        <span style={{ fontWeight: 800, fontSize: "1rem", color: "#1A1A1A" }}>Session by Browser</span>
      </div>

      <div style={{ padding: "0 8px" }}>
        <ActionlessDonutChart
          height={160}
          colors={["#6366F1", "#FF6B9D", "#FBBF24"]}
          labels={["Chrome", "Opera", "Yahoo!"]}
          chartSeries={[50, 30, 20]}
        />
      </div>

      <div style={{ padding: "8px 20px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
        {analytics?.map((item: any, i: number) => (
          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: i < analytics.length - 1 ? "1px solid #F0F0E8" : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {item.icon === "Chrome" ? <Chrome className="w-5 h-5" /> : item.icon === "Opera" ? <Opera className="w-5 h-5" /> : <Yahoo className="w-5 h-5" />}
              <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "#374151" }}>{item.title}</span>
            </div>
            <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
              <span style={{ fontSize: "0.8rem", color: "#6B7280" }}>{item.rate}%</span>
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: item.visit > 0 ? "#22C55E" : "#EF4444" }}>{item.visit}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SessionBrowser;
