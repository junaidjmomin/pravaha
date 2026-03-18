import { cn } from "@/lib/utils";
import ActionlessLineChart from "@/components/charts/actionless-line-chart";
import Dribble from "@/components/icons/dribble";
import Linkedin from "@/components/icons/linkedin";
import Twitter from "@/components/icons/twitter";
import { SVGProps } from "react-html-props";
import { nanoid } from "nanoid";

const Visitor = ({ className, analytics, ...props }: any) => {
  interface visitorsProps {
    id: string;
    title: string;
    category: string;
    rate: number;
    visit: number;
    Icon: (props: SVGProps) => JSX.Element;
    chart: { series: any[] };
  }

  const visitors: visitorsProps[] = [
    { id: nanoid(), Icon: Dribble, title: "Dribbble", category: "Community", rate: 70, visit: 12350, chart: { series: [analytics?.chartSeries] || [] } },
    { id: nanoid(), Icon: Linkedin, title: "LinkedIn", category: "Social Media", rate: 60, visit: 10275, chart: { series: [analytics?.chartSeries2] || [] } },
    { id: nanoid(), Icon: Twitter, title: "Twitter / X", category: "Social Media", rate: 50, visit: 20348, chart: { series: [analytics?.chartSeries3] || [] } },
  ];

  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "20px 24px 16px", borderBottom: "2px solid #F0F0E8", display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "1.75rem", fontWeight: 800, color: "#1A1A1A" }}>{analytics?.total}</span>
            <span style={{ padding: "2px 8px", backgroundColor: "#F0FFF4", border: "1.5px solid #1A1A1A", borderRadius: "9999px", fontSize: "0.7rem", fontWeight: 700, color: "#22C55E" }}>
              {analytics?.inPercent}
            </span>
          </div>
          <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "4px" }}>Traffic Sources</p>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1.5px solid #F0F0E8" }}>
              {["REFERRAL SOURCE", "BOUNCE RATE", "VISITS", "TREND"].map((h) => (
                <th key={h} style={{ padding: "12px 20px", textAlign: h === "TREND" ? "right" : "left", fontSize: "0.65rem", fontWeight: 800, color: "#9CA3AF", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {analytics && visitors.map((v) => (
              <tr key={v.id} style={{ borderBottom: "1px solid #F0F0E8" }}
                onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "#FAFAF5"}
                onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"}
              >
                <td style={{ padding: "16px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <v.Icon />
                    <div>
                      <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "#1A1A1A" }}>{v.title}</p>
                      <p style={{ fontSize: "0.7rem", color: "#9CA3AF" }}>{v.category}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "16px 20px", fontSize: "0.875rem", fontWeight: 600, color: "#1A1A1A" }}>{v.rate}%</td>
                <td style={{ padding: "16px 20px", fontSize: "0.875rem", fontWeight: 600, color: "#1A1A1A" }}>{v.visit.toLocaleString()}</td>
                <td style={{ padding: "16px 20px", maxWidth: "80px" }}>
                  <ActionlessLineChart height={24} colors={["#6366F1"]} strokeWidth={2} chartSeries={v.chart.series} />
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
