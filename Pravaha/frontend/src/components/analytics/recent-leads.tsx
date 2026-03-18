import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";
import { LuUsers } from "react-icons/lu";

const RecentLeads = ({ className, analytics, ...props }: any) => {
  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "20px 24px 16px", borderBottom: "2px solid #F0F0E8", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <LuUsers size={16} style={{ color: "#6366F1" }} />
          <span style={{ fontWeight: 800, fontSize: "1rem", color: "#1A1A1A" }}>Recent Leads</span>
        </div>
        <span style={{ padding: "2px 8px", backgroundColor: "#EEF2FF", border: "1.5px solid #1A1A1A", borderRadius: "9999px", fontSize: "0.65rem", fontWeight: 800, color: "#6366F1" }}>
          {analytics?.length ?? 0} LEADS
        </span>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1.5px solid #F0F0E8" }}>
              {["NAME", "EMAIL", "DEAL VALUE", "STATUS"].map((h) => (
                <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: "0.65rem", fontWeight: 800, color: "#9CA3AF", letterSpacing: "0.08em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {analytics?.map((item: any, index: number) => (
              <tr
                key={index}
                style={{ borderBottom: "1px solid #F0F0E8", transition: "background 0.1s" }}
                onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "#FAFAF5"}
                onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"}
              >
                <td style={{ padding: "14px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "36px", height: "36px", backgroundColor: ["#EEF2FF","#FFF0F5","#F0FFF4","#FFFBEB"][index % 4], border: "2px solid #1A1A1A", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.875rem", color: "#1A1A1A", flexShrink: 0 }}>
                      {item.name?.charAt(0) || "?"}
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "#1A1A1A" }}>{item.name}</p>
                      <p style={{ fontSize: "0.7rem", color: "#9CA3AF" }}>{item.country}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "14px 20px", fontSize: "0.875rem", color: "#374151" }}>{item.email}</td>
                <td style={{ padding: "14px 20px", fontSize: "0.875rem", fontWeight: 700, color: "#1A1A1A" }}>${item.dealValue?.toLocaleString()}</td>
                <td style={{ padding: "14px 20px" }}>
                  <span style={{
                    padding: "3px 10px",
                    borderRadius: "9999px",
                    border: "1.5px solid #1A1A1A",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    backgroundColor: item.status === "success" ? "#F0FFF4" : item.status === "error" ? "#FFF5F5" : "#FFFBEB",
                    color: item.status === "success" ? "#22C55E" : item.status === "error" ? "#EF4444" : "#92400E",
                  }}>
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentLeads;
