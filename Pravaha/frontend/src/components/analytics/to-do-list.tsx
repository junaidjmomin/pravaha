"use client";
import { nanoid } from "nanoid";
import { cn } from "@/lib/utils";
import { HTMLAttributes, useState } from "react";
import { LuCheck, LuTarget } from "react-icons/lu";

type Props = HTMLAttributes<HTMLDivElement>;

const todos = [
  { id: nanoid(), title: "Follow up with enterprise prospects", complete: true },
  { id: nanoid(), title: "Analyze Q1 conversion funnel", complete: false },
  { id: nanoid(), title: "Schedule product demo calls", complete: false },
  { id: nanoid(), title: "Update CRM with new contacts", complete: false },
  { id: nanoid(), title: "Review team call recordings", complete: false },
];

const ToDoList = ({ className, ...props }: Props) => {
  const [checked, setChecked] = useState<Set<string>>(new Set(todos.filter(t => t.complete).map(t => t.id)));
  const toggle = (id: string) => setChecked(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const progress = Math.round((checked.size / todos.length) * 100);

  return (
    <div
      className={cn(className)}
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "16px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "24px 24px 16px", borderBottom: "2px solid #F0F0E8", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "40px", height: "40px", backgroundColor: "#EEF2FF", border: "2px solid #1A1A1A", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "2px 2px 0px rgba(99, 102, 241, 0.1)" }}>
            <LuTarget size={18} style={{ color: "#6366F1" }} />
          </div>
          <span style={{ fontWeight: 800, fontSize: "1.125rem", color: "#1A1A1A" }}>Deal Actions</span>
        </div>
        <span style={{ padding: "6px 12px", backgroundColor: "#EEF2FF", border: "2px solid #1A1A1A", borderRadius: "12px", fontSize: "0.7rem", fontWeight: 800, color: "#6366F1", boxShadow: "1px 1px 0px rgba(99, 102, 241, 0.1)" }}>
          {checked.size}/{todos.length}
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ padding: "16px 24px", borderBottom: "2px solid #F0F0E8" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
          <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.08em" }}>Completion</span>
          <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "#6366F1" }}>{progress}%</span>
        </div>
        <div style={{ height: "10px", backgroundColor: "#F0F0E8", borderRadius: "12px", border: "2px solid #1A1A1A", overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, height: "100%", backgroundColor: "#6366F1", transition: "width 0.3s ease", borderRadius: "10px" }} />
        </div>
      </div>

      <div style={{ padding: "12px 16px 16px" }}>
        {todos.map(({ id, title }) => (
          <div
            key={id}
            onClick={() => toggle(id)}
            style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 10px", borderRadius: "10px", cursor: "pointer", transition: "background 0.15s ease-out" }}
            onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "#FAFAF5"}
            onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"}
          >
            <div style={{ width: "22px", height: "22px", border: "2px solid #1A1A1A", borderRadius: "8px", backgroundColor: checked.has(id) ? "#6366F1" : "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.15s", boxShadow: checked.has(id) ? "2px 2px 0px rgba(99, 102, 241, 0.2)" : "none" }}>
              {checked.has(id) && <LuCheck size={13} color="white" strokeWidth={3} />}
            </div>
            <span style={{ fontSize: "0.85rem", fontWeight: 500, color: checked.has(id) ? "#9CA3AF" : "#1A1A1A", textDecoration: checked.has(id) ? "line-through" : "none", transition: "all 0.15s" }}>
              {title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ToDoList;
