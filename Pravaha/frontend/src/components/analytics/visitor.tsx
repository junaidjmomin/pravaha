import { cn } from "@/lib/utils";
import { useMemo } from "react";
import ActionlessLineChart from "@/components/charts/actionless-line-chart";
import Dribble from "@/components/icons/dribble";
import Linkedin from "@/components/icons/linkedin";
import Twitter from "@/components/icons/twitter";
import { SVGProps } from "react-html-props";

interface ChartSeries {
  name: string;
  data: number[];
}

const normalizeSeries = (name: string, data: unknown): ChartSeries[] => {
  if (!Array.isArray(data)) {
    return [];
  }

  return [
    {
      name,
      data: data.map((value) => (typeof value === "number" ? value : Number(value) || 0)),
    },
  ];
};

const Visitor = ({ className, analytics, ...props }: any) => {
  interface VisitorsProps {
    id: string;
    title: string;
    category: string;
    rate: number;
    visit: number;
    Icon: (props: SVGProps) => JSX.Element;
    chart: { series: ChartSeries[] };
  }

  const visitors: VisitorsProps[] = useMemo(() => {
    if (!analytics) return [];
    return [
      { id: "dribbble", Icon: Dribble, title: "Dribbble", category: "Community", rate: 70, visit: 12350, chart: { series: normalizeSeries("Dribbble", analytics.chartSeries) } },
      { id: "linkedin", Icon: Linkedin, title: "LinkedIn", category: "Social Media", rate: 60, visit: 10275, chart: { series: normalizeSeries("LinkedIn", analytics.chartSeries2) } },
      { id: "twitter", Icon: Twitter, title: "Twitter / X", category: "Social Media", rate: 50, visit: 20348, chart: { series: normalizeSeries("Twitter / X", analytics.chartSeries3) } },
    ];
  }, [analytics]);

  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "16px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "24px 24px 16px", borderBottom: "2px solid #F0F0E8", display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <span style={{ fontSize: "2rem", fontWeight: 800, color: "#1A1A1A" }}>{analytics?.total}</span>
            <span style={{ padding: "6px 12px", backgroundColor: "#F0FFF4", border: "2px solid #1A1A1A", borderRadius: "12px", fontSize: "0.75rem", fontWeight: 700, color: "#22C55E", boxShadow: "1px 1px 0px rgba(34, 197, 94, 0.1)" }}>
              {analytics?.inPercent}
            </span>
          </div>
          <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 }}>Traffic Sources</p>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #F0F0E8", backgroundColor: "#FAFAF5" }}>
              {["REFERRAL SOURCE", "BOUNCE RATE", "VISITS", "TREND"].map((heading) => (
                <th key={heading} style={{ padding: "14px 20px", textAlign: heading === "TREND" ? "right" : "left", fontSize: "0.7rem", fontWeight: 800, color: "#9CA3AF", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visitors.length > 0 && visitors.map((visitor) => (
              <tr
                key={visitor.id}
                style={{ borderBottom: "1px solid #F0F0E8", transition: "background 0.15s ease-out" }}
                onMouseEnter={(event) => (event.currentTarget as HTMLElement).style.backgroundColor = "#FAFAF5"}
                onMouseLeave={(event) => (event.currentTarget as HTMLElement).style.backgroundColor = "transparent"}
              >
                <td style={{ padding: "16px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <visitor.Icon />
                    <div>
                      <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "#1A1A1A", margin: 0 }}>{visitor.title}</p>
                      <p style={{ fontSize: "0.75rem", color: "#9CA3AF", margin: "2px 0 0" }}>{visitor.category}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "16px 20px", fontSize: "0.9rem", fontWeight: 600, color: "#1A1A1A" }}>{visitor.rate}%</td>
                <td style={{ padding: "16px 20px", fontSize: "0.9rem", fontWeight: 600, color: "#1A1A1A" }}>{visitor.visit.toLocaleString()}</td>
                <td style={{ padding: "16px 20px", maxWidth: "80px" }}>
                  <ActionlessLineChart height={28} colors={["#6366F1"]} strokeWidth={2} chartSeries={visitor.chart.series} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Visitor;
