"use client";

import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { API_BASE_URL, getAuthHeaders } from "@/lib/api";
import {
  LuArrowRight,
  LuBot,
  LuPlugZap,
  LuRefreshCw,
  LuShieldCheck,
  LuToggleLeft,
  LuToggleRight,
  LuWorkflow,
} from "react-icons/lu";

type CrmStatus = {
  connected?: boolean;
  portal_id?: string;
  connected_at?: string;
};

type SyncLogEntry = {
  event?: string;
  provider?: string;
  entity_id?: string;
  status?: string;
  error?: string;
  timestamp?: string;
  created_at?: string;
};

type AutomationItem = {
  automation_id?: string;
  name?: string;
  type?: string;
  description?: string;
  enabled?: boolean;
  scope?: Record<string, unknown>;
  schedule?: Record<string, unknown>;
  config?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
};

type AutomationRun = {
  automation_id?: string;
  automation_name?: string;
  status?: string;
  error?: string;
  output?: Record<string, unknown>;
  created_at?: string;
};

const crmActions = [
  {
    title: "Auto-create contact",
    description: "When a buyer submits the proposal chat lead form.",
  },
  {
    title: "Auto-create deal",
    description: "When a proposal is generated from uploaded documents.",
  },
  {
    title: "Log call summary",
    description: "When a sales call finishes and the summary is available.",
  },
  {
    title: "Log bulk email activity",
    description: "When a mail campaign is sent from the dashboard.",
  },
];

function formatDate(value?: string) {
  if (!value) return "Pending";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export default function SettingsPage() {
  const router = useRouter();
  const [crmStatus, setCrmStatus] = useState<CrmStatus | null>(null);
  const [syncLog, setSyncLog] = useState<SyncLogEntry[]>([]);
  const [automations, setAutomations] = useState<AutomationItem[]>([]);
  const [runs, setRuns] = useState<AutomationRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const [crmResponse, logResponse, automationResponse, runsResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/admin/crm/status`, { headers: getAuthHeaders() }),
        axios.get(`${API_BASE_URL}/admin/crm/sync_log`, { headers: getAuthHeaders() }),
        axios.get(`${API_BASE_URL}/admin/automations`, { headers: getAuthHeaders() }),
        axios.get(`${API_BASE_URL}/admin/automations/runs`, {
          params: { limit: 10 },
          headers: getAuthHeaders(),
        }),
      ]);

      setCrmStatus(crmResponse.data);
      setSyncLog(Array.isArray(logResponse.data) ? logResponse.data : []);
      setAutomations(Array.isArray(automationResponse.data) ? automationResponse.data : []);
      setRuns(Array.isArray(runsResponse.data) ? runsResponse.data : []);
    } catch (error: any) {
      if (error?.response?.status === 401) {
        router.push("/sign-in");
        return;
      }
      toast.error("Unable to load settings.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const connectHubSpot = async () => {
    setBusyAction("connect");
    try {
      window.location.assign(`${API_BASE_URL}/admin/crm/connect`);
    } catch (error: any) {
      const message = error?.response?.data?.detail || "Could not start HubSpot connection.";
      toast.error(message);
    } finally {
      setBusyAction(null);
    }
  };

  const disconnectHubSpot = async () => {
    setBusyAction("disconnect");
    try {
      await axios.delete(`${API_BASE_URL}/admin/crm/disconnect`, { headers: getAuthHeaders() });
      toast.success("HubSpot disconnected.");
      await loadSettings();
    } catch (error: any) {
      const message = error?.response?.data?.detail || "Could not disconnect HubSpot.";
      toast.error(message);
    } finally {
      setBusyAction(null);
    }
  };

  const toggleAutomation = async (automationId: string, enabled: boolean) => {
    setBusyAction(`toggle-${automationId}`);
    try {
      await axios.post(
        `${API_BASE_URL}/admin/automations/${automationId}/toggle`,
        { enabled },
        { headers: getAuthHeaders() }
      );
      toast.success(enabled ? "Automation enabled." : "Automation disabled.");
      await loadSettings();
    } catch (error: any) {
      const message = error?.response?.data?.detail || "Could not update automation.";
      toast.error(message);
    } finally {
      setBusyAction(null);
    }
  };

  const runAutomation = async (automationId: string) => {
    setBusyAction(`run-${automationId}`);
    try {
      await axios.post(
        `${API_BASE_URL}/admin/automations/${automationId}/run`,
        { input: {} },
        { headers: getAuthHeaders() }
      );
      toast.success("Automation run queued.");
      await loadSettings();
    } catch (error: any) {
      const message = error?.response?.data?.detail || "Could not run automation.";
      toast.error(message);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 text-slate-950">
      <section className="rounded-[32px] border-2 border-black bg-white p-6 shadow-[10px_10px_0_#000] md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-black bg-[#DBEAFE] px-4 py-2 text-xs font-black uppercase tracking-[0.25em]">
              <LuWorkflow size={14} />
              CRM and automation control center
            </div>
            <h1 className="mt-5 text-4xl font-black leading-tight md:text-6xl">Integrations, sync logs, and agent automation.</h1>
            <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-slate-700">
              This page keeps the operational layer visible: HubSpot status, recent sync events, automation toggles, and
              the internal agent workflows that keep Pravaha moving after the tab is closed.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadSettings()}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-black bg-[#FFF7ED] px-4 py-3 text-sm font-black shadow-[4px_4px_0_#000] transition-transform hover:translate-x-[1px] hover:translate-y-[1px]"
          >
            <LuRefreshCw size={14} />
            Refresh all
          </button>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[28px] border-2 border-black bg-white p-6 shadow-[10px_10px_0_#000]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">HubSpot</p>
              <h2 className="mt-2 text-2xl font-black">CRM connection</h2>
            </div>
            <span
              className={`inline-flex items-center gap-2 rounded-full border-2 border-black px-3 py-1 text-xs font-black uppercase tracking-[0.2em] ${
                crmStatus?.connected ? "bg-[#DCFCE7] text-emerald-900" : "bg-[#FEE2E2] text-rose-900"
              }`}
            >
              <LuShieldCheck size={14} />
              {crmStatus?.connected ? "Connected" : "Disconnected"}
            </span>
          </div>

          <div className="mt-5 grid gap-3">
            <div className="rounded-2xl border-2 border-black bg-[#FFFDF7] p-4 shadow-[4px_4px_0_#000]">
              <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Portal ID</div>
              <div className="mt-2 text-sm font-semibold">{crmStatus?.portal_id || "Not connected"}</div>
            </div>
            <div className="rounded-2xl border-2 border-black bg-[#FFFDF7] p-4 shadow-[4px_4px_0_#000]">
              <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Connected at</div>
              <div className="mt-2 text-sm font-semibold">{formatDate(crmStatus?.connected_at)}</div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={connectHubSpot}
              disabled={busyAction === "connect"}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-black bg-[#C4B5FD] px-4 py-3 text-sm font-black shadow-[4px_4px_0_#000] transition-transform hover:translate-x-[1px] hover:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <LuPlugZap size={14} />
              {busyAction === "connect" ? "Connecting..." : "Connect HubSpot"}
            </button>
            <button
              type="button"
              onClick={disconnectHubSpot}
              disabled={busyAction === "disconnect" || !crmStatus?.connected}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-black bg-white px-4 py-3 text-sm font-black shadow-[4px_4px_0_#000] transition-transform hover:translate-x-[1px] hover:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <LuPlugZap size={14} />
              {busyAction === "disconnect" ? "Disconnecting..." : "Disconnect"}
            </button>
          </div>

          <div className="mt-6 rounded-2xl border-2 border-black bg-[#E0F2FE] p-4 shadow-[4px_4px_0_#000]">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-sky-800">What syncs</p>
            <div className="mt-3 grid gap-3">
              {crmActions.map((action) => (
                <div key={action.title} className="rounded-xl border-2 border-black bg-white px-3 py-3">
                  <div className="text-sm font-black">{action.title}</div>
                  <div className="mt-1 text-sm font-medium text-slate-600">{action.description}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border-2 border-black bg-white p-6 shadow-[10px_10px_0_#000]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Automation overview</p>
              <h2 className="mt-2 text-2xl font-black">Agent workflows</h2>
            </div>
            <div className="rounded-full border-2 border-black bg-[#DCFCE7] px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-emerald-900">
              {automations.length} active definitions
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {automations.length ? (
              automations.map((automation) => {
                const automationId = automation.automation_id || automation.name || "automation";
                const enabled = Boolean(automation.enabled);

                return (
                  <div key={automationId} className="rounded-2xl border-2 border-black bg-[#FFFDF7] p-4 shadow-[4px_4px_0_#000]">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <LuBot size={16} className="text-slate-700" />
                          <h3 className="text-lg font-black">{automation.name || "Untitled automation"}</h3>
                        </div>
                        <p className="mt-2 text-sm font-medium leading-6 text-slate-700">
                          {automation.description || "No description provided."}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-slate-600">
                          <span className="rounded-full border-2 border-black bg-white px-3 py-1">
                            {automation.type || "custom"}
                          </span>
                          <span className="rounded-full border-2 border-black bg-white px-3 py-1">
                            {enabled ? "Enabled" : "Disabled"}
                          </span>
                          <span className="rounded-full border-2 border-black bg-white px-3 py-1">
                            Updated {formatDate(automation.updated_at)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => toggleAutomation(automationId, !enabled)}
                          disabled={busyAction === `toggle-${automationId}`}
                          className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-white px-3 py-2 text-sm font-black shadow-[4px_4px_0_#000] disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {enabled ? <LuToggleRight size={16} /> : <LuToggleLeft size={16} />}
                          {enabled ? "Disable" : "Enable"}
                        </button>
                        <button
                          type="button"
                          onClick={() => runAutomation(automationId)}
                          disabled={busyAction === `run-${automationId}`}
                          className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#C4B5FD] px-3 py-2 text-sm font-black shadow-[4px_4px_0_#000] disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          <LuArrowRight size={14} />
                          Run now
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-black bg-slate-50 p-5 text-sm font-medium text-slate-500">
                No automations found. Create one from the admin automation API to see it here.
              </div>
            )}
          </div>

          <div className="mt-6 rounded-2xl border-2 border-black bg-[#FDE2FF] p-4 shadow-[4px_4px_0_#000]">
            <div className="flex items-center gap-2">
              <LuBot size={16} />
              <p className="text-xs font-black uppercase tracking-[0.2em] text-fuchsia-900">Agent automation overview</p>
            </div>
            <p className="mt-3 text-sm font-medium leading-6 text-slate-700">
              The internal agent layer is for revenue ops only. It should summarize transcripts, draft CRM notes, suggest
              proposal revisions, recommend the next best action, and prepare manager briefs. Every action should stay
              auditable and reviewable.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-[28px] border-2 border-black bg-white p-6 shadow-[10px_10px_0_#000]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">CRM sync log</p>
              <h2 className="mt-2 text-2xl font-black">Recent events</h2>
            </div>
            <div className="rounded-full border-2 border-black bg-[#DBEAFE] px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-sky-900">
              {syncLog.length} entries
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border-2 border-black">
            <div className="grid grid-cols-5 border-b-2 border-black bg-[#FFF7ED] px-4 py-3 text-[11px] font-black uppercase tracking-[0.22em] text-slate-600">
              <span>Event</span>
              <span>Provider</span>
              <span>Entity</span>
              <span>Status</span>
              <span>Time</span>
            </div>
            <div className="divide-y-2 divide-black">
              {syncLog.length ? (
                syncLog.map((entry, index) => (
                  <div key={`${entry.event || "event"}-${index}`} className="grid grid-cols-5 gap-2 bg-white px-4 py-3 text-sm">
                    <span className="font-black">{entry.event || "unknown"}</span>
                    <span className="font-semibold capitalize">{entry.provider || "hubspot"}</span>
                    <span className="font-semibold break-all">{entry.entity_id || "n/a"}</span>
                    <span className="font-black uppercase tracking-[0.18em] text-slate-700">{entry.status || "unknown"}</span>
                    <span className="font-medium text-slate-600">{formatDate(entry.timestamp || entry.created_at)}</span>
                    {entry.error ? (
                      <div className="col-span-5 mt-2 rounded-xl border-2 border-black bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-rose-900">
                        {entry.error}
                      </div>
                    ) : null}
                  </div>
                ))
              ) : (
                <div className="bg-slate-50 px-4 py-6 text-sm font-medium text-slate-500">No sync events yet.</div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border-2 border-black bg-white p-6 shadow-[10px_10px_0_#000]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Recent runs</p>
              <h2 className="mt-2 text-2xl font-black">Automation history</h2>
            </div>
            <div className="rounded-full border-2 border-black bg-[#DCFCE7] px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-emerald-900">
              {runs.length} runs
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {runs.length ? (
              runs.map((run, index) => (
                <div key={`${run.automation_id || "run"}-${index}`} className="rounded-2xl border-2 border-black bg-[#FFFDF7] p-4 shadow-[4px_4px_0_#000]">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-black">{run.automation_name || run.automation_id || "Automation run"}</div>
                      <div className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                        {formatDate(run.created_at)}
                      </div>
                    </div>
                    <span className="rounded-full border-2 border-black bg-white px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em]">
                      {run.status || "unknown"}
                    </span>
                  </div>
                  {run.error ? (
                    <div className="mt-3 rounded-xl border-2 border-black bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-rose-900">
                      {run.error}
                    </div>
                  ) : null}
                </div>
              ))
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-black bg-slate-50 p-5 text-sm font-medium text-slate-500">
                No recent automation runs.
              </div>
            )}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="rounded-[24px] border-2 border-black bg-[#FFF7ED] p-4 text-sm font-black shadow-[6px_6px_0_#000]">
          Loading settings...
        </div>
      ) : null}
    </main>
  );
}
