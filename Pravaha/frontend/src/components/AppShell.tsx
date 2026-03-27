"use client";

import { Sidebar } from "@/components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LuSearch } from "react-icons/lu";
import { API_BASE_URL } from "@/lib/api";

const QUICK_NAV = [
  { label: "Dashboard", href: "/dashboard", keywords: "home analytics brief actions" },
  { label: "AI Chat", href: "/chat", keywords: "chat assistant buyer team admin" },
  { label: "PDF Ingestion", href: "/dashboard/pdf", keywords: "pdf upload ingest documents" },
  { label: "Agent Calls", href: "/dashboard/voice", keywords: "voice calls coaching transcript objections" },
  { label: "Mass Mail", href: "/dashboard/email", keywords: "email campaigns outreach bulk" },
  { label: "Proposals", href: "/dashboard/proposals", keywords: "proposal buyer engagement revisions" },
  { label: "Sales Coach", href: "/salesteam_chatbot", keywords: "sales coach objection templates chatbot AI team" },
  { label: "Coaching Hub", href: "/dashboard/coaching", keywords: "coaching tips history leaderboard playbook analytics" },
  { label: "Settings", href: "/dashboard/settings", keywords: "hubspot crm automations integration" },
  { label: "Onboarding", href: "/onboarding", keywords: "setup wizard company docs" },
  { label: "Pricing", href: "/pricing", keywords: "plans subscription enterprise growth starter" },
];

interface SearchResult {
  type: "document" | "proposal" | "call" | "lead";
  id: string;
  title: string;
  snippet: string;
  score: number;
  created_at: string;
}

const RESULT_HREF: Record<string, string> = {
  document: "/dashboard/pdf",
  proposal: "/dashboard/proposals",
  call: "/dashboard/voice",
  lead: "/dashboard/proposals",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [palettePathname, setPalettePathname] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const pathname = usePathname();
  const router = useRouter();
  const isPaletteOpen = open && palettePathname === pathname;

  const navResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return QUICK_NAV;
    return QUICK_NAV.filter((item) =>
      `${item.label} ${item.keywords}`.toLowerCase().includes(normalized)
    );
  }, [query]);

  useEffect(() => {
    if (query.length < 3) {
      return;
    }
    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/admin/search?q=${encodeURIComponent(query)}`,
          {
            headers: { Accept: "application/json" },
            credentials: "include",
          }
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        }
      } catch { /* ignore */ }
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const openPalette = () => {
    setPalettePathname(pathname);
    setOpen(true);
    setQuery("");
    setSearchResults([]);
  };

  const closePalette = () => {
    setOpen(false);
    setPalettePathname("");
    setQuery("");
    setSearchResults([]);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (isPaletteOpen) {
          setOpen(false);
          setPalettePathname("");
          setQuery("");
          setSearchResults([]);
        } else {
          setPalettePathname(pathname);
          setOpen(true);
          setQuery("");
          setSearchResults([]);
        }
      }
      if (event.key === "Escape") {
        setOpen(false);
        setPalettePathname("");
        setQuery("");
        setSearchResults([]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPaletteOpen, pathname]);

  const visibleSearchResults = query.length < 3 ? [] : searchResults;

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{
        backgroundColor: "#FAFAF5",
        backgroundImage: "linear-gradient(#E5E5DD 1px, transparent 1px), linear-gradient(90deg, #E5E5DD 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <Sidebar />
      <div className="flex-1 h-full flex flex-col overflow-hidden">
        <div className="border-b-2 border-black bg-white px-4 py-3 lg:px-6">
          <button
            type="button"
            onClick={openPalette}
            suppressHydrationWarning
            className="flex w-full max-w-xl items-center gap-3 rounded-2xl border-2 border-black bg-[#FFFDF7] px-4 py-3 text-left shadow-[4px_4px_0_#000] transition-transform hover:translate-x-[1px] hover:translate-y-[1px]"
          >
            <LuSearch className="text-slate-500" size={18} />
              <span className="flex-1 text-sm font-semibold text-slate-600">
              Search pages, proposals, calls, leads, or settings
              </span>
            <span className="rounded-lg border-2 border-black bg-slate-100 px-2 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">
              Ctrl K
            </span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </div>
      </div>
      {isPaletteOpen && (
        <div className="absolute inset-0 z-50 flex items-start justify-center bg-black/20 px-4 py-16" onClick={closePalette}>
          <div
            className="w-full max-w-2xl rounded-[28px] border-2 border-black bg-white p-5 shadow-[10px_10px_0_#000]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 rounded-2xl border-2 border-black bg-[#FFFDF7] px-4 py-3 shadow-[4px_4px_0_#000]">
              <LuSearch className="text-slate-500" size={18} />
              <input
                autoFocus
                value={query}
                onChange={(event) => {
                  const nextQuery = event.target.value;
                  setQuery(nextQuery);
                  if (nextQuery.length < 3) {
                    setSearchResults([]);
                  }
                }}
                placeholder="Jump to pages or search proposals, calls, and leads"
                className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none"
              />
            </div>
            <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto">
              {navResults.length > 0 && (
                <>
                  <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 px-1">Pages</div>
                  {navResults.map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        closePalette();
                        router.push(item.href);
                      }}
                      className="block w-full rounded-2xl border-2 border-black bg-slate-50 px-4 py-3 text-left shadow-[4px_4px_0_#000] transition-transform hover:translate-x-[1px] hover:translate-y-[1px]"
                    >
                      <div className="text-sm font-black text-slate-950">{item.label}</div>
                      <div className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{item.href}</div>
                    </button>
                  ))}
                </>
              )}

              {visibleSearchResults.length > 0 && (
                <>
                  <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 px-1 pt-2">Search Results</div>
                  {visibleSearchResults.map((result, i) => (
                    <button
                      key={`${result.type}-${result.id}-${i}`}
                      type="button"
                      onClick={() => {
                        closePalette();
                        router.push(RESULT_HREF[result.type] || "/dashboard");
                      }}
                      className="block w-full rounded-2xl border-2 border-black bg-white px-4 py-3 text-left shadow-[4px_4px_0_#000] transition-transform hover:translate-x-[1px] hover:translate-y-[1px]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black uppercase tracking-[0.15em] rounded-full border-2 border-black px-2 py-0.5 bg-slate-100">{result.type}</span>
                        <span className="text-sm font-black text-slate-950">{result.title}</span>
                      </div>
                      {result.snippet && (
                        <div className="mt-1 text-xs text-slate-500 truncate">{result.snippet}</div>
                      )}
                    </button>
                  ))}
                </>
              )}

              {navResults.length === 0 && visibleSearchResults.length === 0 && (
                <div className="rounded-2xl border-2 border-dashed border-black bg-slate-50 px-4 py-6 text-sm font-semibold text-slate-500">
                  No matches. Try &quot;proposal&quot;, &quot;lead&quot;, &quot;crm&quot;, &quot;calls&quot;, or &quot;pricing&quot;.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
