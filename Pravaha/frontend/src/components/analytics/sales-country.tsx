import { cn } from "@/lib/utils";
import { DivProps } from "react-html-props";
import worldMap from "@/__fakeData__/map/worldMap.json";
import { VectorMap } from "@south-paw/react-vector-maps";
import { Progress } from "@/components/ui/progress";
import SingleDot from "@/components/icons/single-dot";
import { Button } from "@/components/ui/button";

const SalesCountry = ({ className, analytics, ...props }: any) => {
  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "16px", boxShadow: "4px 4px 0px #1A1A1A", padding: "24px", overflow: "hidden" }}
      {...props}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h6 style={{ fontSize: "1.125rem", fontWeight: 800, color: "#1A1A1A", margin: 0, marginBottom: "4px" }}>Sales by Country</h6>
          <p style={{ fontSize: "0.875rem", color: "#9CA3AF", margin: 0 }}>Geographic distribution</p>
        </div>

        <button style={{ width: "36px", height: "36px", padding: 0, backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "10px", cursor: "pointer", fontWeight: 700, fontSize: "0.85rem", boxShadow: "2px 2px 0px #1A1A1A", transition: "all 0.15s ease-out" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(1px,1px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0px 0px 0px #1A1A1A"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translate(0,0)"; (e.currentTarget as HTMLElement).style.boxShadow = "2px 2px 0px #1A1A1A"; }}
        >…</button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {analytics && analytics?.percountry.map((item: any, ind: number) => (
          <div
            key={ind}
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: "12px", borderBottom: ind < analytics.percountry.length - 1 ? "1px solid #F0F0E8" : "none" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: "100px" }}>
              <SingleDot className="w-2 h-2" />
              <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "#1A1A1A" }}>{item.name}</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1 }}>
              <Progress
                value={item.count}
                style={{ height: "6px" }}
              />
              <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "#1A1A1A", minWidth: "40px", textAlign: "right" }}>{item.count}%</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "24px", padding: "16px", backgroundColor: "#F5F5F0", border: "2px solid #1A1A1A", borderRadius: "12px", height: "200px", position: "relative" }}>
        <div style={{ position: "absolute", inset: "16px", overflow: "hidden" }}>
          <VectorMap {...worldMap} />
        </div>
      </div>
    </div>
  );
};

export default SalesCountry;
