"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { clearAuthSession } from "@/lib/auth-client";
import {
  LuBarChart4,
  LuVoicemail,
  LuMailSearch,
  LuUsers,
  LuFileText,
  LuChevronLeft,
  LuZap,
  LuLogOut,
  LuBrain,
  LuSettings2,
} from "react-icons/lu";
import { FaFilePdf } from "react-icons/fa6";

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: string;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: <LuBarChart4 size={16} /> },
  { label: "AI Chat", href: "/chat", icon: <LuBrain size={16} />, badge: "AI", badgeColor: "#6366F1" },
  { label: "PDF Ingestion", href: "/dashboard/pdf", icon: <FaFilePdf size={15} /> },
  { label: "Agent Calls", href: "/dashboard/voice", icon: <LuVoicemail size={16} />, badge: "LIVE", badgeColor: "#22C55E" },
  { label: "Mass Mail", href: "/dashboard/email", icon: <LuMailSearch size={16} /> },
  { label: "Proposals", href: "/dashboard/proposals", icon: <LuFileText size={16} />, badge: "NEW", badgeColor: "#FF6B9D" },
  { label: "Sales Coach", href: "/salesteam_chatbot", icon: <LuUsers size={16} /> },
  { label: "Settings", href: "/dashboard/settings", icon: <LuSettings2 size={16} /> },
];

const MOBILE_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: <LuBarChart4 size={20} /> },
  { label: "Chat", href: "/chat", icon: <LuBrain size={20} /> },
  { label: "Proposals", href: "/dashboard/proposals", icon: <LuFileText size={20} /> },
  { label: "Email", href: "/dashboard/email", icon: <LuMailSearch size={20} /> },
  { label: "Voice", href: "/dashboard/voice", icon: <LuVoicemail size={20} /> },
];

export const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = () => {
    clearAuthSession();
    router.push("/sign-in");
  };

  return (
    <>
    {/* Mobile bottom tab bar */}
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex md:hidden items-center justify-around bg-white border-t-2 border-black py-2">
      {MOBILE_NAV.map((item) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 text-xs font-semibold ${active ? "text-indigo-600" : "text-gray-500"}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>

    {/* Desktop sidebar */}
    <aside
      className="hidden md:flex"
      style={{
        width: collapsed ? "64px" : "220px",
        minWidth: collapsed ? "64px" : "220px",
        transition: "width 0.25s ease, min-width 0.25s ease",
        backgroundColor: "#FFFFFF",
        borderRight: "2px solid #1A1A1A",
        flexDirection: "column",
        height: "100vh",
        position: "relative",
        flexShrink: 0,
      }}
    >
      {/* Logo / Brand */}
      <div
        style={{
          padding: collapsed ? "16px 12px" : "16px 16px",
          borderBottom: "2px solid #1A1A1A",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          overflow: "hidden",
        }}
      >
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: "12px", textDecoration: "none", width: "100%" }}>
          <Image
            src="/logo-pravaha.jpg"
            alt="Pravaha Logo"
            width={40}
            height={40}
            style={{
              borderRadius: "10px",
              border: "2px solid #1A1A1A",
              boxShadow: "3px 3px 0px #1A1A1A",
              flexShrink: 0,
              objectFit: "cover",
            }}
          />
          {!collapsed && (
            <span style={{ fontWeight: 800, fontSize: "1.1rem", color: "#1A1A1A", whiteSpace: "nowrap" }}>
              Pravaha
            </span>
          )}
        </Link>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        style={{
          position: "absolute",
          top: "22px",
          right: "-14px",
          width: "26px",
          height: "26px",
          backgroundColor: "#FBBF24",
          border: "2px solid #1A1A1A",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "2px 2px 0px #1A1A1A",
          zIndex: 10,
          transition: "transform 0.25s ease",
        }}
        title={collapsed ? "Expand" : "Collapse"}
      >
        <LuChevronLeft
          size={14}
          style={{
            transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.25s ease",
            color: "#1A1A1A",
          }}
        />
      </button>

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: "12px 10px", display: "flex", flexDirection: "column", gap: "4px", overflowY: "auto" }}>
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: collapsed ? "10px 12px" : "9px 12px",
                borderRadius: "10px",
                border: `2px solid ${active ? "#1A1A1A" : "transparent"}`,
                backgroundColor: active ? "#6366F1" : "transparent",
                color: active ? "#FFFFFF" : "#1A1A1A",
                fontWeight: 600,
                fontSize: "0.8375rem",
                textDecoration: "none",
                boxShadow: active ? "3px 3px 0px #1A1A1A" : "none",
                transition: "background 0.1s, border-color 0.1s, box-shadow 0.1s",
                overflow: "hidden",
                whiteSpace: "nowrap",
                justifyContent: collapsed ? "center" : "flex-start",
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "#F0F0E8";
                  (e.currentTarget as HTMLElement).style.borderColor = "#1A1A1A";
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                  (e.currentTarget as HTMLElement).style.borderColor = "transparent";
                }
              }}
            >
              <span style={{ flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && (
                <>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.badge && (
                    <span
                      style={{
                        fontSize: "0.6rem",
                        fontWeight: 800,
                        padding: "1px 6px",
                        borderRadius: "9999px",
                        border: `1.5px solid ${active ? "#ffffff80" : "#1A1A1A"}`,
                        backgroundColor: active ? "rgba(255,255,255,0.2)" : item.badgeColor + "22",
                        color: active ? "#FFFFFF" : item.badgeColor,
                        letterSpacing: "0.05em",
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* AI Badge Strip */}
      {!collapsed && (
        <div
          style={{
            margin: "0 10px",
            padding: "10px 12px",
            borderRadius: "10px",
            border: "2px solid #1A1A1A",
            backgroundColor: "#EEF2FF",
            boxShadow: "3px 3px 0px #1A1A1A",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "12px",
          }}
        >
          <LuZap size={14} style={{ color: "#6366F1", flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "#6366F1" }}>Powered by Groq</div>
            <div style={{ fontSize: "0.65rem", color: "#6B7280", fontWeight: 500 }}>Llama3 · RAG · Pinecone</div>
          </div>
        </div>
      )}

      {/* Logout */}
      <div style={{ padding: "10px 10px", borderTop: "2px solid #1A1A1A" }}>
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            width: "100%",
            padding: "9px 12px",
            borderRadius: "10px",
            border: "2px solid transparent",
            backgroundColor: "transparent",
            color: "#EF4444",
            fontWeight: 600,
            fontSize: "0.8375rem",
            cursor: "pointer",
            transition: "background 0.1s, border-color 0.1s",
            justifyContent: collapsed ? "center" : "flex-start",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = "#FFF5F5";
            (e.currentTarget as HTMLElement).style.borderColor = "#EF4444";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
            (e.currentTarget as HTMLElement).style.borderColor = "transparent";
          }}
        >
          <LuLogOut size={16} style={{ flexShrink: 0 }} />
          {!collapsed && <span>Log Out</span>}
        </button>
      </div>
    </aside>
    </>
  );
};

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        style={{
          position: "absolute",
          top: "22px",
          right: "-14px",
          width: "26px",
          height: "26px",
          backgroundColor: "#FBBF24",
          border: "2px solid #1A1A1A",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "2px 2px 0px #1A1A1A",
          zIndex: 10,
          transition: "transform 0.25s ease",
        }}
        title={collapsed ? "Expand" : "Collapse"}
      >
        <LuChevronLeft
          size={14}
          style={{
            transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.25s ease",
            color: "#1A1A1A",
          }}
        />
      </button>

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: "12px 10px", display: "flex", flexDirection: "column", gap: "4px", overflowY: "auto" }}>
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: collapsed ? "10px 12px" : "9px 12px",
                borderRadius: "10px",
                border: `2px solid ${active ? "#1A1A1A" : "transparent"}`,
                backgroundColor: active ? "#6366F1" : "transparent",
                color: active ? "#FFFFFF" : "#1A1A1A",
                fontWeight: 600,
                fontSize: "0.8375rem",
                textDecoration: "none",
                boxShadow: active ? "3px 3px 0px #1A1A1A" : "none",
                transition: "background 0.1s, border-color 0.1s, box-shadow 0.1s",
                overflow: "hidden",
                whiteSpace: "nowrap",
                justifyContent: collapsed ? "center" : "flex-start",
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "#F0F0E8";
                  (e.currentTarget as HTMLElement).style.borderColor = "#1A1A1A";
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                  (e.currentTarget as HTMLElement).style.borderColor = "transparent";
                }
              }}
            >
              <span style={{ flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && (
                <>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.badge && (
                    <span
                      style={{
                        fontSize: "0.6rem",
                        fontWeight: 800,
                        padding: "1px 6px",
                        borderRadius: "9999px",
                        border: `1.5px solid ${active ? "#ffffff80" : "#1A1A1A"}`,
                        backgroundColor: active ? "rgba(255,255,255,0.2)" : item.badgeColor + "22",
                        color: active ? "#FFFFFF" : item.badgeColor,
                        letterSpacing: "0.05em",
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* AI Badge Strip */}
      {!collapsed && (
        <div
          style={{
            margin: "0 10px",
            padding: "10px 12px",
            borderRadius: "10px",
            border: "2px solid #1A1A1A",
            backgroundColor: "#EEF2FF",
            boxShadow: "3px 3px 0px #1A1A1A",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "12px",
          }}
        >
          <LuZap size={14} style={{ color: "#6366F1", flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "#6366F1" }}>Powered by Groq</div>
            <div style={{ fontSize: "0.65rem", color: "#6B7280", fontWeight: 500 }}>Llama3 · RAG · Pinecone</div>
          </div>
        </div>
      )}

      {/* Logout */}
      <div style={{ padding: "10px 10px", borderTop: "2px solid #1A1A1A" }}>
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            width: "100%",
            padding: "9px 12px",
            borderRadius: "10px",
            border: "2px solid transparent",
            backgroundColor: "transparent",
            color: "#EF4444",
            fontWeight: 600,
            fontSize: "0.8375rem",
            cursor: "pointer",
            transition: "background 0.1s, border-color 0.1s",
            justifyContent: collapsed ? "center" : "flex-start",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = "#FFF5F5";
            (e.currentTarget as HTMLElement).style.borderColor = "#EF4444";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
            (e.currentTarget as HTMLElement).style.borderColor = "transparent";
          }}
        >
          <LuLogOut size={16} style={{ flexShrink: 0 }} />
          {!collapsed && <span>Log Out</span>}
        </button>
      </div>
    </aside>
    </>
  );
};
