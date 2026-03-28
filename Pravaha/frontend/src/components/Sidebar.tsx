"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { clearAuthSession } from "@/lib/auth-client";
import {
  LuBarChart4,
  LuVoicemail,
  LuMailSearch,
  LuFileText,
  LuChevronLeft,
  LuZap,
  LuLogOut,
  LuBrain,
  LuSettings2,
  LuBell,
} from "react-icons/lu";
import { FaFilePdf } from "react-icons/fa6";
import { PravahaLogo, PravahaLogoIcon } from "@/components/PravahaLogo";
import axios from "axios";
import { API_BASE_URL, getAuthHeaders } from "@/lib/api";

import { AUTH_ROLE_KEY, type AuthRole } from "@/lib/route-access";

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: string;
  /** Roles that can see this item. Omit to show to everyone. */
  roles?: AuthRole[];
};

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: <LuBarChart4 size={16} />, roles: ["admin"] },
  { label: "AI Chat", href: "/chat", icon: <LuBrain size={16} />, badge: "AI", badgeColor: "#6366F1" },
  { label: "PDF Ingestion", href: "/dashboard/pdf", icon: <FaFilePdf size={15} />, roles: ["admin"] },
  { label: "Agent Calls", href: "/dashboard/voice", icon: <LuVoicemail size={16} />, badge: "LIVE", badgeColor: "#22C55E", roles: ["admin"] },
  { label: "Mass Mail", href: "/dashboard/email", icon: <LuMailSearch size={16} />, roles: ["admin"] },
  { label: "Proposals", href: "/dashboard/proposals", icon: <LuFileText size={16} />, badge: "NEW", badgeColor: "#FF6B9D", roles: ["admin"] },
  { label: "Sales Coach", href: "/salesteam_chatbot", icon: <LuBrain size={16} />, roles: ["admin", "team"] },
  { label: "Coaching Hub", href: "/dashboard/coaching", icon: <LuZap size={16} />, badge: "NEW", badgeColor: "#6366F1", roles: ["admin"] },
  { label: "Settings", href: "/dashboard/settings", icon: <LuSettings2 size={16} />, roles: ["admin"] },
];

const MOBILE_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: <LuBarChart4 size={20} />, roles: ["admin"] },
  { label: "Chat", href: "/chat", icon: <LuBrain size={20} /> },
  { label: "Proposals", href: "/dashboard/proposals", icon: <LuFileText size={20} />, roles: ["admin"] },
  { label: "Coach", href: "/salesteam_chatbot", icon: <LuZap size={20} />, roles: ["admin", "team"] },
  { label: "Email", href: "/dashboard/email", icon: <LuMailSearch size={20} />, roles: ["admin"] },
  { label: "Voice", href: "/dashboard/voice", icon: <LuVoicemail size={20} />, roles: ["admin"] },
];

const filterByRole = (items: NavItem[], role: AuthRole): NavItem[] =>
  items.filter((item) => !item.roles || item.roles.includes(role));

export const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [role, setRole] = useState<AuthRole>("user");
  const pathname = usePathname();
  const router = useRouter();

  // Read role from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(AUTH_ROLE_KEY);
    if (stored === "admin" || stored === "team" || stored === "user") {
      setRole(stored);
    }
  }, []);

  const isAdmin = role === "admin";
  const visibleNav = filterByRole(NAV_ITEMS, role);
  const visibleMobileNav = filterByRole(MOBILE_NAV, role);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/admin/notifications/unread_count`, { headers: getAuthHeaders(), withCredentials: true });
      setUnreadCount(res.data.unread_count || 0);
    } catch { /* admin-only, silently fail for non-admins */ }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/admin/notifications/?limit=15`, { headers: getAuthHeaders(), withCredentials: true });
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unread_count || 0);
    } catch { /* silently fail */ }
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      await axios.post(`${API_BASE_URL}/admin/notifications/read_all`, {}, { headers: getAuthHeaders(), withCredentials: true });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch { /* silently fail */ }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount, isAdmin]);

  const handleLogout = async () => {
    await clearAuthSession();
    router.push("/sign-in");
  };

  return (
    <>
    {/* Mobile bottom tab bar */}
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex md:hidden items-center justify-around bg-white border-t-2 border-black py-2">
      {visibleMobileNav.map((item) => {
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
          justifyContent: collapsed ? "center" : "flex-start",
          overflow: "hidden",
        }}
      >
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
          {collapsed ? (
            <div style={{ boxShadow: "3px 3px 0px #1A1A1A", borderRadius: "10px" }}>
              <PravahaLogoIcon size={36} />
            </div>
          ) : (
            <PravahaLogo size="sm" showText={true} />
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
        {visibleNav.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              suppressHydrationWarning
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

      {/* Notification Bell — admin only */}
      {isAdmin && <div style={{ padding: "0 10px", marginBottom: "8px", position: "relative" }}>
        <button
          onClick={() => { setShowNotifPanel((v) => !v); if (!showNotifPanel) fetchNotifications(); }}
          title="Notifications"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            width: "100%",
            padding: collapsed ? "10px 12px" : "9px 12px",
            borderRadius: "10px",
            border: "2px solid transparent",
            backgroundColor: showNotifPanel ? "#FEF3C7" : "transparent",
            color: "#1A1A1A",
            fontWeight: 600,
            fontSize: "0.8375rem",
            cursor: "pointer",
            justifyContent: collapsed ? "center" : "flex-start",
            position: "relative",
            transition: "background 0.1s",
          }}
          onMouseEnter={(e) => { if (!showNotifPanel) (e.currentTarget as HTMLElement).style.backgroundColor = "#F0F0E8"; }}
          onMouseLeave={(e) => { if (!showNotifPanel) (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
        >
          <span style={{ position: "relative", flexShrink: 0 }}>
            <LuBell size={16} />
            {unreadCount > 0 && (
              <span style={{
                position: "absolute", top: "-4px", right: "-6px",
                width: "16px", height: "16px", borderRadius: "50%",
                backgroundColor: "#EF4444", border: "2px solid #FFFFFF",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.55rem", fontWeight: 800, color: "#FFFFFF",
              }}>
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </span>
          {!collapsed && <span>Notifications</span>}
        </button>
        {showNotifPanel && !collapsed && (
          <div style={{
            position: "absolute", left: "100%", bottom: 0,
            marginLeft: "8px", width: "320px", maxHeight: "400px",
            backgroundColor: "#FFFFFF", border: "2px solid #1A1A1A", borderRadius: "12px",
            boxShadow: "6px 6px 0px #1A1A1A", zIndex: 50, overflow: "hidden",
            display: "flex", flexDirection: "column",
          }}>
            <div style={{ padding: "12px 14px", borderBottom: "2px solid #1A1A1A", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 800, fontSize: "0.85rem" }}>Notifications</span>
              {unreadCount > 0 && (
                <button onClick={markAllRead} style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366F1", background: "none", border: "none", cursor: "pointer" }}>
                  Mark all read
                </button>
              )}
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
              {notifications.length === 0 ? (
                <div style={{ padding: "20px 12px", textAlign: "center", color: "#9CA3AF", fontSize: "0.8rem" }}>No notifications yet</div>
              ) : notifications.map((n) => (
                <div
                  key={n.notification_id}
                  style={{
                    padding: "10px 12px", marginBottom: "4px", borderRadius: "8px",
                    backgroundColor: n.read ? "#FAFAF5" : "#EEF2FF",
                    border: n.read ? "1px solid #E5E5DD" : "1.5px solid #C7D2FE",
                    cursor: n.metadata?.proposal_id ? "pointer" : "default",
                  }}
                  onClick={() => {
                    if (n.metadata?.proposal_id) {
                      router.push("/dashboard/proposals");
                      setShowNotifPanel(false);
                    }
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: "0.78rem", color: "#1A1A1A" }}>{n.title}</div>
                  <div style={{ fontSize: "0.72rem", color: "#6B7280", marginTop: "2px" }}>{n.message}</div>
                  <div style={{ fontSize: "0.62rem", color: "#9CA3AF", marginTop: "4px" }}>
                    {n.created_at ? new Date(n.created_at).toLocaleString() : ""}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>}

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
          suppressHydrationWarning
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
