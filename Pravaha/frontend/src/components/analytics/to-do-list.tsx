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
      style={{ backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "14px", boxShadow: "4px 4px 0px #1A1A1A", overflow: "hidden" }}
      {...props}
    >
      <div style={{ padding: "20px 20px 16px", borderBottom: "1.5px solid #F0F0E8", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <LuTarget size={15} style={{ color: "#6366F1" }} />
          <span style={{ fontWeight: 800, fontSize: "1rem", color: "#1A1A1A" }}>Deal Actions</span>
        </div>
        <span style={{ padding: "2px 8px", backgroundColor: "#EEF2FF", border: "1.5px solid #1A1A1A", borderRadius: "9999px", fontSize: "0.65rem", fontWeight: 800, color: "#6366F1" }}>
          {checked.size}/{todos.length}
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ padding: "12px 20px", borderBottom: "1.5px solid #F0F0E8" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
          <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#6B7280" }}>Completion</span>
          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#6366F1" }}>{progress}%</span>
        </div>
        <div style={{ height: "8px", backgroundColor: "#F0F0E8", borderRadius: "9999px", border: "1.5px solid #1A1A1A", overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, height: "100%", backgroundColor: "#6366F1", transition: "width 0.3s ease", borderRadius: "9999px" }} />
        </div>
      </div>

      <div style={{ padding: "8px 12px 12px" }}>
        {todos.map(({ id, title }) => (
          <div
            key={id}
            onClick={() => toggle(id)}
            style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 8px", borderRadius: "8px", cursor: "pointer", transition: "background 0.1s" }}
            onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "#FAFAF5"}
            onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"}
          >
            <div style={{ width: "20px", height: "20px", border: "2px solid #1A1A1A", borderRadius: "6px", backgroundColor: checked.has(id) ? "#6366F1" : "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.15s" }}>
              {checked.has(id) && <LuCheck size={12} color="white" strokeWidth={3} />}
            </div>
            <span style={{ fontSize: "0.825rem", fontWeight: 500, color: checked.has(id) ? "#9CA3AF" : "#1A1A1A", textDecoration: checked.has(id) ? "line-through" : "none", transition: "all 0.15s" }}>
              {title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ToDoList;
