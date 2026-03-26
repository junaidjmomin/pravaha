"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";
import { LuArrowRight, LuTarget } from "react-icons/lu";

type TaskStatus = "action" | "monitor" | "clear";

type LiveTask = {
  id: string;
  title: string;
  detail: string;
  href?: string;
  status: TaskStatus;
};

type Props = HTMLAttributes<HTMLDivElement> & {
  tasks: LiveTask[];
};

const statusTone: Record<TaskStatus, { label: string; bg: string; fg: string }> = {
  action: { label: "Action", bg: "#FEE2E2", fg: "#B91C1C" },
  monitor: { label: "Monitor", bg: "#FEF3C7", fg: "#B45309" },
  clear: { label: "Clear", bg: "#DCFCE7", fg: "#166534" },
};

const ToDoList = ({ className, tasks, ...props }: Props) => {
  const activeCount = tasks.filter((task) => task.status !== "clear").length;

  return (
    <div
      className={cn(className)}
      style={{
        backgroundColor: "#FFFFFF",
        border: "2px solid #1A1A1A",
        borderRadius: "16px",
        boxShadow: "4px 4px 0px #1A1A1A",
        overflow: "hidden",
      }}
      {...props}
    >
      <div
        style={{
          padding: "24px 24px 16px",
          borderBottom: "2px solid #F0F0E8",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              backgroundColor: "#EEF2FF",
              border: "2px solid #1A1A1A",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "2px 2px 0px rgba(99, 102, 241, 0.1)",
            }}
          >
            <LuTarget size={18} style={{ color: "#6366F1" }} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: "1.125rem", color: "#1A1A1A" }}>Ops Queue</div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9CA3AF" }}>Live actions derived from dashboard data</div>
          </div>
        </div>
        <span
          style={{
            padding: "6px 12px",
            backgroundColor: "#EEF2FF",
            border: "2px solid #1A1A1A",
            borderRadius: "12px",
            fontSize: "0.7rem",
            fontWeight: 800,
            color: "#6366F1",
            boxShadow: "1px 1px 0px rgba(99, 102, 241, 0.1)",
          }}
        >
          {activeCount} active
        </span>
      </div>

      <div style={{ padding: "16px" }}>
        {tasks.length ? (
          <div style={{ display: "grid", gap: "12px" }}>
            {tasks.map((task) => {
              const tone = statusTone[task.status];
              const content = (
                <div
                  style={{
                    padding: "14px",
                    borderRadius: "14px",
                    border: "2px solid #1A1A1A",
                    backgroundColor: "#FFFFFF",
                    boxShadow: "3px 3px 0px #1A1A1A",
                    display: "grid",
                    gap: "10px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between", gap: "12px" }}>
                    <div>
                      <div style={{ fontSize: "0.92rem", fontWeight: 800, color: "#1A1A1A" }}>{task.title}</div>
                      <div style={{ marginTop: "6px", fontSize: "0.8rem", lineHeight: 1.5, color: "#6B7280", fontWeight: 500 }}>
                        {task.detail}
                      </div>
                    </div>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "12px",
                        border: "2px solid #1A1A1A",
                        backgroundColor: tone.bg,
                        color: tone.fg,
                        fontSize: "0.7rem",
                        fontWeight: 800,
                        boxShadow: "1px 1px 0px rgba(26, 26, 26, 0.1)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {tone.label}
                    </span>
                  </div>
                  {task.href ? (
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.78rem", fontWeight: 800, color: "#111827" }}>
                        Open workflow <LuArrowRight size={14} />
                      </span>
                    </div>
                  ) : null}
                </div>
              );

              if (!task.href) {
                return <div key={task.id}>{content}</div>;
              }

              return (
                <Link key={task.id} href={task.href} style={{ textDecoration: "none" }}>
                  {content}
                </Link>
              );
            })}
          </div>
        ) : (
          <div
            style={{
              border: "2px dashed #D6D3D1",
              borderRadius: "14px",
              backgroundColor: "#FAFAF5",
              padding: "20px",
              fontSize: "0.9rem",
              fontWeight: 600,
              color: "#6B7280",
            }}
          >
            No live operational tasks are available yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default ToDoList;
