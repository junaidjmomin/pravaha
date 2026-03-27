"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { API_BASE_URL, getAuthHeaders } from "@/lib/api";
import {
  LuPlug,
  LuTrash2,
  LuSend,
  LuZap,
  LuToggleLeft,
  LuToggleRight,
  LuPlus,
  LuX,
} from "react-icons/lu";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ZapierStatus = {
  api_key_configured: boolean;
  webhook_count: number;
  rule_count: number;
  last_activity?: string;
};

type ZapierWebhook = {
  webhook_id: string;
  event_type: string;
  webhook_url: string;
  label: string;
  enabled: boolean;
  last_fired_at?: string;
  last_status?: string;
  fire_count?: number;
};

type ZapierRule = {
  rule_id: string;
  name: string;
  event_type: string;
  conditions: Record<string, unknown>;
  actions: Array<{ type: string; webhook_id?: string; action?: string }>;
  enabled: boolean;
  created_at?: string;
};

type EventType = {
  event_type: string;
  description: string;
};

function formatDate(value?: string) {
  if (!value) return "Never";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

function maskUrl(url: string) {
  try {
    const u = new URL(url);
    return `${u.hostname}${u.pathname.slice(0, 20)}…`;
  } catch {
    return url.slice(0, 30) + "…";
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ZapierCard() {
  const [status, setStatus] = useState<ZapierStatus | null>(null);
  const [webhooks, setWebhooks] = useState<ZapierWebhook[]>([]);
  const [rules, setRules] = useState<ZapierRule[]>([]);
  const [eventTypes, setEventTypes] = useState<EventType[]>([]);
  const [loading, setLoading] = useState(true);

  // API key form
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [savingKey, setSavingKey] = useState(false);

  // Webhook form
  const [showWebhookForm, setShowWebhookForm] = useState(false);
  const [newWebhookEvent, setNewWebhookEvent] = useState("");
  const [newWebhookUrl, setNewWebhookUrl] = useState("");
  const [newWebhookLabel, setNewWebhookLabel] = useState("");
  const [savingWebhook, setSavingWebhook] = useState(false);

  // Rule form
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [newRuleName, setNewRuleName] = useState("");
  const [newRuleEvent, setNewRuleEvent] = useState("");
  const [newRuleWebhookId, setNewRuleWebhookId] = useState("");
  const [savingRule, setSavingRule] = useState(false);

  // Test buyer events
  const [showTestEvents, setShowTestEvents] = useState(false);
  const [testProposalId, setTestProposalId] = useState("PROP-TEST-" + Date.now());
  const [testBuyerEmail, setTestBuyerEmail] = useState("test@example.com");
  const [triggeringEvent, setTriggeringEvent] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // Data loading
  // ---------------------------------------------------------------------------

  const load = async () => {
    try {
      const [statusRes, webhooksRes, rulesRes, eventsRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/admin/zapier/status`, { headers: getAuthHeaders() }),
        axios.get(`${API_BASE_URL}/admin/zapier/webhooks`, { headers: getAuthHeaders() }),
        axios.get(`${API_BASE_URL}/admin/zapier/rules`, { headers: getAuthHeaders() }),
        axios.get(`${API_BASE_URL}/admin/zapier/events`, { headers: getAuthHeaders() }),
      ]);

      if (statusRes.status === "fulfilled") setStatus(statusRes.value.data);
      if (webhooksRes.status === "fulfilled") setWebhooks(webhooksRes.value.data.webhooks ?? []);
      if (rulesRes.status === "fulfilled") setRules(rulesRes.value.data.rules ?? []);
      if (eventsRes.status === "fulfilled") setEventTypes(eventsRes.value.data.events ?? []);
    } catch {
      // Silent — Zapier may not be set up yet
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  const saveApiKey = async () => {
    if (!apiKeyInput.trim()) return;
    setSavingKey(true);
    try {
      await axios.put(
        `${API_BASE_URL}/admin/zapier/api-key`,
        { api_key: apiKeyInput.trim() },
        { headers: getAuthHeaders() },
      );
      toast.success("Zapier API key saved");
      setApiKeyInput("");
      await load();
    } catch {
      toast.error("Failed to save API key");
    } finally {
      setSavingKey(false);
    }
  };

  const deleteApiKey = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/admin/zapier/api-key`, { headers: getAuthHeaders() });
      toast.success("API key removed");
      await load();
    } catch {
      toast.error("Failed to remove API key");
    }
  };

  const createWebhook = async () => {
    if (!newWebhookEvent || !newWebhookUrl || !newWebhookLabel) {
      toast.error("Fill in all webhook fields");
      return;
    }
    setSavingWebhook(true);
    try {
      await axios.post(
        `${API_BASE_URL}/admin/zapier/webhooks`,
        { event_type: newWebhookEvent, webhook_url: newWebhookUrl, label: newWebhookLabel },
        { headers: getAuthHeaders() },
      );
      toast.success("Webhook created");
      setShowWebhookForm(false);
      setNewWebhookEvent(""); setNewWebhookUrl(""); setNewWebhookLabel("");
      await load();
    } catch {
      toast.error("Failed to create webhook");
    } finally {
      setSavingWebhook(false);
    }
  };

  const toggleWebhook = async (webhookId: string, enabled: boolean) => {
    try {
      await axios.patch(
        `${API_BASE_URL}/admin/zapier/webhooks/${webhookId}`,
        { enabled: !enabled },
        { headers: getAuthHeaders() },
      );
      await load();
    } catch {
      toast.error("Failed to update webhook");
    }
  };

  const deleteWebhook = async (webhookId: string) => {
    try {
      await axios.delete(`${API_BASE_URL}/admin/zapier/webhooks/${webhookId}`, { headers: getAuthHeaders() });
      toast.success("Webhook deleted");
      await load();
    } catch {
      toast.error("Failed to delete webhook");
    }
  };

  const testWebhook = async (webhookId: string) => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/admin/zapier/webhooks/${webhookId}/test`,
        {},
        { headers: getAuthHeaders() },
      );
      if (res.data.status === "success") {
        toast.success("Test payload sent successfully");
      } else {
        toast.error(`Test failed: ${res.data.error ?? "unknown"}`);
      }
    } catch {
      toast.error("Test failed");
    }
  };

  const triggerBuyerEvent = async (eventType: "page_view" | "question" | "cta_click") => {
    if (!testProposalId || !testBuyerEmail) {
      toast.error("Fill in proposal ID and email");
      return;
    }
    setTriggeringEvent(eventType);
    try {
      let endpoint = "";
      let payload: Record<string, unknown> = {
        proposal_id: testProposalId,
        buyer_email: testBuyerEmail,
      };

      if (eventType === "page_view") {
        endpoint = "/events/buyer/page-view";
        payload = { ...payload, buyer_name: "Test User", is_repeat: false };
      } else if (eventType === "question") {
        endpoint = "/events/buyer/question";
        payload = { ...payload, question: "What is your pricing structure?" };
      } else if (eventType === "cta_click") {
        endpoint = "/events/buyer/cta-click";
        payload = { ...payload, cta_label: "Schedule Demo" };
      }

      const url = `${API_BASE_URL}${endpoint}`;
      console.log("Triggering event:", { url, payload });

      const res = await axios.post(url, payload);
      const score = res.data.score;
      const tier = res.data.tier;

      let msg = `✅ ${eventType === "page_view" ? "Page view" : eventType === "question" ? "Question" : "CTA click"} recorded`;
      if (score !== undefined) msg += ` — Score: ${score} (${tier})`;
      toast.success(msg);
    } catch (err: unknown) {
      console.error("Event trigger error:", err);
      const errMsg = (err as any)?.response?.data?.detail || (err as any)?.message || "Failed to trigger event";
      toast.error(String(errMsg));
    } finally {
      setTriggeringEvent(null);
    }
  };

  const createRule = async () => {
    if (!newRuleName || !newRuleEvent || !newRuleWebhookId) {
      toast.error("Fill in all rule fields");
      return;
    }
    setSavingRule(true);
    try {
      await axios.post(
        `${API_BASE_URL}/admin/zapier/rules`,
        {
          name: newRuleName,
          event_type: newRuleEvent,
          conditions: {},
          actions: [{ type: "zapier_webhook", webhook_id: newRuleWebhookId }],
        },
        { headers: getAuthHeaders() },
      );
      toast.success("Rule created");
      setShowRuleForm(false);
      setNewRuleName(""); setNewRuleEvent(""); setNewRuleWebhookId("");
      await load();
    } catch {
      toast.error("Failed to create rule");
    } finally {
      setSavingRule(false);
    }
  };

  const deleteRule = async (ruleId: string) => {
    try {
      await axios.delete(`${API_BASE_URL}/admin/zapier/rules/${ruleId}`, { headers: getAuthHeaders() });
      toast.success("Rule deleted");
      await load();
    } catch {
      toast.error("Failed to delete rule");
    }
  };

  const toggleRule = async (ruleId: string, enabled: boolean) => {
    try {
      await axios.patch(
        `${API_BASE_URL}/admin/zapier/rules/${ruleId}`,
        { enabled: !enabled },
        { headers: getAuthHeaders() },
      );
      await load();
    } catch {
      toast.error("Failed to update rule");
    }
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  if (loading) {
    return (
      <div className="rounded-[28px] border-2 border-black bg-white p-6 shadow-[10px_10px_0_#000]">
        <p className="text-sm text-gray-500">Loading Zapier integration…</p>
      </div>
    );
  }

  return (
    <div className="rounded-[28px] border-2 border-black bg-white p-6 shadow-[10px_10px_0_#000] space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-black bg-orange-400">
            <LuZap className="h-5 w-5 text-black" />
          </div>
          <div>
            <h2 className="text-lg font-black">Zapier Integration</h2>
            <p className="text-xs text-gray-500">Automate Pravaha events across 8,000+ apps</p>
          </div>
        </div>
        <span
          className={`rounded-full border-2 border-black px-3 py-1 text-xs font-bold ${
            status?.api_key_configured ? "bg-green-300" : "bg-gray-200"
          }`}
        >
          {status?.api_key_configured ? "Connected" : "Not configured"}
        </span>
      </div>

      {/* Stats row */}
      {status && (
        <div className="flex gap-4 text-sm">
          <div className="rounded-xl border-2 border-black bg-yellow-100 px-3 py-2 text-center">
            <div className="text-lg font-black">{status.webhook_count}</div>
            <div className="text-xs text-gray-600">Webhooks</div>
          </div>
          <div className="rounded-xl border-2 border-black bg-blue-100 px-3 py-2 text-center">
            <div className="text-lg font-black">{status.rule_count}</div>
            <div className="text-xs text-gray-600">Rules</div>
          </div>
          {status.last_activity && (
            <div className="rounded-xl border-2 border-black bg-gray-100 px-3 py-2 text-center">
              <div className="text-xs font-bold truncate max-w-[120px]">{formatDate(status.last_activity)}</div>
              <div className="text-xs text-gray-600">Last activity</div>
            </div>
          )}
        </div>
      )}

      {/* API Key Section */}
      <div className="space-y-2">
        <h3 className="font-bold text-sm">Zapier API Key</h3>
        <p className="text-xs text-gray-500">Used for AI Actions API and inbound webhooks. Store in Zapier credentials.</p>
        <div className="flex gap-2">
          <input
            type="password"
            placeholder={status?.api_key_configured ? "••••••••••••• (already saved)" : "Enter Zapier API key"}
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            className="flex-1 rounded-xl border-2 border-black px-3 py-2 text-sm focus:outline-none"
          />
          <button
            onClick={saveApiKey}
            disabled={savingKey || !apiKeyInput.trim()}
            className="rounded-xl border-2 border-black bg-black px-4 py-2 text-sm font-bold text-white hover:bg-gray-800 disabled:opacity-40"
          >
            {savingKey ? "Saving…" : "Save"}
          </button>
          {status?.api_key_configured && (
            <button
              onClick={deleteApiKey}
              className="rounded-xl border-2 border-black bg-red-200 px-3 py-2 hover:bg-red-300"
            >
              <LuTrash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Webhooks Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Outbound Webhooks</h3>
          <button
            onClick={() => setShowWebhookForm(!showWebhookForm)}
            className="flex items-center gap-1 rounded-xl border-2 border-black bg-orange-300 px-3 py-1.5 text-xs font-bold hover:bg-orange-400"
          >
            <LuPlus className="h-3 w-3" />
            Add webhook
          </button>
        </div>

        {/* Add webhook form */}
        {showWebhookForm && (
          <div className="rounded-xl border-2 border-black bg-orange-50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">New webhook</span>
              <button onClick={() => setShowWebhookForm(false)}><LuX className="h-4 w-4" /></button>
            </div>
            <select
              value={newWebhookEvent}
              onChange={(e) => setNewWebhookEvent(e.target.value)}
              className="w-full rounded-xl border-2 border-black px-3 py-2 text-xs focus:outline-none"
            >
              <option value="">Select event type…</option>
              {eventTypes.map((et) => (
                <option key={et.event_type} value={et.event_type}>{et.event_type}</option>
              ))}
            </select>
            <input
              placeholder="https://hooks.zapier.com/hooks/catch/…"
              value={newWebhookUrl}
              onChange={(e) => setNewWebhookUrl(e.target.value)}
              className="w-full rounded-xl border-2 border-black px-3 py-2 text-xs focus:outline-none"
            />
            <input
              placeholder="Label (e.g. Notify Slack on hot lead)"
              value={newWebhookLabel}
              onChange={(e) => setNewWebhookLabel(e.target.value)}
              className="w-full rounded-xl border-2 border-black px-3 py-2 text-xs focus:outline-none"
            />
            <button
              onClick={createWebhook}
              disabled={savingWebhook}
              className="w-full rounded-xl border-2 border-black bg-black py-2 text-xs font-bold text-white hover:bg-gray-800 disabled:opacity-40"
            >
              {savingWebhook ? "Creating…" : "Create webhook"}
            </button>
          </div>
        )}

        {/* Webhook list */}
        {webhooks.length === 0 ? (
          <p className="text-xs text-gray-400 italic">No webhooks configured yet.</p>
        ) : (
          <div className="space-y-2">
            {webhooks.map((wh) => (
              <div
                key={wh.webhook_id}
                className="flex items-center justify-between rounded-xl border-2 border-black bg-gray-50 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold truncate">{wh.label}</span>
                    <span className="rounded-full border border-black bg-orange-100 px-2 py-0.5 text-xs">
                      {wh.event_type}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-gray-500">
                    {maskUrl(wh.webhook_url)} · fired {wh.fire_count ?? 0}× ·{" "}
                    <span className={wh.last_status === "success" ? "text-green-600" : wh.last_status === "failed" ? "text-red-500" : "text-gray-400"}>
                      {wh.last_status ?? "never fired"}
                    </span>
                    {wh.last_fired_at && ` · ${formatDate(wh.last_fired_at)}`}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-3 shrink-0">
                  <button
                    onClick={() => toggleWebhook(wh.webhook_id, wh.enabled)}
                    className="text-gray-600 hover:text-black"
                    title={wh.enabled ? "Disable" : "Enable"}
                  >
                    {wh.enabled
                      ? <LuToggleRight className="h-5 w-5 text-green-600" />
                      : <LuToggleLeft className="h-5 w-5 text-gray-400" />}
                  </button>
                  <button
                    onClick={() => testWebhook(wh.webhook_id)}
                    className="rounded-lg border border-black bg-blue-100 px-2 py-1 text-xs font-bold hover:bg-blue-200"
                    title="Send test payload"
                  >
                    <LuSend className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => deleteWebhook(wh.webhook_id)}
                    className="rounded-lg border border-black bg-red-100 px-2 py-1 text-xs font-bold hover:bg-red-200"
                  >
                    <LuTrash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rules Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Automation Rules (IF → THEN)</h3>
          <button
            onClick={() => setShowRuleForm(!showRuleForm)}
            className="flex items-center gap-1 rounded-xl border-2 border-black bg-blue-300 px-3 py-1.5 text-xs font-bold hover:bg-blue-400"
          >
            <LuPlus className="h-3 w-3" />
            Add rule
          </button>
        </div>

        {/* Add rule form */}
        {showRuleForm && (
          <div className="rounded-xl border-2 border-black bg-blue-50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">New rule</span>
              <button onClick={() => setShowRuleForm(false)}><LuX className="h-4 w-4" /></button>
            </div>
            <input
              placeholder="Rule name (e.g. Hot lead → Slack)"
              value={newRuleName}
              onChange={(e) => setNewRuleName(e.target.value)}
              className="w-full rounded-xl border-2 border-black px-3 py-2 text-xs focus:outline-none"
            />
            <select
              value={newRuleEvent}
              onChange={(e) => setNewRuleEvent(e.target.value)}
              className="w-full rounded-xl border-2 border-black px-3 py-2 text-xs focus:outline-none"
            >
              <option value="">IF event fires…</option>
              {eventTypes.map((et) => (
                <option key={et.event_type} value={et.event_type}>{et.event_type} — {et.description}</option>
              ))}
            </select>
            <select
              value={newRuleWebhookId}
              onChange={(e) => setNewRuleWebhookId(e.target.value)}
              className="w-full rounded-xl border-2 border-black px-3 py-2 text-xs focus:outline-none"
            >
              <option value="">THEN fire webhook…</option>
              {webhooks.map((wh) => (
                <option key={wh.webhook_id} value={wh.webhook_id}>{wh.label} ({wh.event_type})</option>
              ))}
            </select>
            <button
              onClick={createRule}
              disabled={savingRule}
              className="w-full rounded-xl border-2 border-black bg-black py-2 text-xs font-bold text-white hover:bg-gray-800 disabled:opacity-40"
            >
              {savingRule ? "Creating…" : "Create rule"}
            </button>
          </div>
        )}

        {/* Rules list */}
        {rules.length === 0 ? (
          <p className="text-xs text-gray-400 italic">No rules configured yet.</p>
        ) : (
          <div className="space-y-2">
            {rules.map((rule) => (
              <div
                key={rule.rule_id}
                className="flex items-center justify-between rounded-xl border-2 border-black bg-gray-50 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold truncate">{rule.name}</span>
                    <span className="rounded-full border border-black bg-blue-100 px-2 py-0.5 text-xs">
                      {rule.event_type}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-gray-500">
                    {rule.actions.length} action{rule.actions.length !== 1 ? "s" : ""}
                    {" · "}created {formatDate(rule.created_at)}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-3 shrink-0">
                  <button
                    onClick={() => toggleRule(rule.rule_id, rule.enabled)}
                    title={rule.enabled ? "Disable" : "Enable"}
                  >
                    {rule.enabled
                      ? <LuToggleRight className="h-5 w-5 text-green-600" />
                      : <LuToggleLeft className="h-5 w-5 text-gray-400" />}
                  </button>
                  <button
                    onClick={() => deleteRule(rule.rule_id)}
                    className="rounded-lg border border-black bg-red-100 px-2 py-1 text-xs font-bold hover:bg-red-200"
                  >
                    <LuTrash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Test Buyer Events */}
      <div className="space-y-3 border-t-2 border-black pt-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Test Buyer Events</h3>
          <button
            onClick={() => setShowTestEvents(!showTestEvents)}
            className="flex items-center gap-1 rounded-xl border-2 border-black bg-purple-300 px-3 py-1.5 text-xs font-bold hover:bg-purple-400"
          >
            {showTestEvents ? "Hide" : "Show"}
          </button>
        </div>

        {showTestEvents && (
          <div className="rounded-xl border-2 border-black bg-purple-50 p-4 space-y-3">
            <p className="text-xs text-gray-600">Trigger buyer interaction events to test your webhook (10 + 25 + 30 = 65 points triggers high_engagement)</p>

            <div className="space-y-2">
              <label className="text-xs font-bold">Proposal ID</label>
              <input
                value={testProposalId}
                onChange={(e) => setTestProposalId(e.target.value)}
                placeholder="PROP-TEST-001"
                className="w-full rounded-xl border-2 border-black px-3 py-2 text-xs focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold">Buyer Email</label>
              <input
                value={testBuyerEmail}
                onChange={(e) => setTestBuyerEmail(e.target.value)}
                placeholder="buyer@example.com"
                className="w-full rounded-xl border-2 border-black px-3 py-2 text-xs focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => triggerBuyerEvent("page_view")}
                disabled={triggeringEvent === "page_view"}
                className="flex-1 rounded-xl border-2 border-black bg-green-200 py-2 text-xs font-bold hover:bg-green-300 disabled:opacity-40"
              >
                {triggeringEvent === "page_view" ? "Sending…" : "Page View (+10pts)"}
              </button>
              <button
                onClick={() => triggerBuyerEvent("question")}
                disabled={triggeringEvent === "question"}
                className="flex-1 rounded-xl border-2 border-black bg-yellow-200 py-2 text-xs font-bold hover:bg-yellow-300 disabled:opacity-40"
              >
                {triggeringEvent === "question" ? "Sending…" : "Question (+25pts)"}
              </button>
              <button
                onClick={() => triggerBuyerEvent("cta_click")}
                disabled={triggeringEvent === "cta_click"}
                className="flex-1 rounded-xl border-2 border-black bg-blue-200 py-2 text-xs font-bold hover:bg-blue-300 disabled:opacity-40"
              >
                {triggeringEvent === "cta_click" ? "Sending…" : "CTA Click (+30pts)"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Event types reference */}
      <details className="rounded-xl border-2 border-black">
        <summary className="cursor-pointer px-4 py-3 text-xs font-bold select-none">
          Supported event types ({eventTypes.length})
        </summary>
        <div className="px-4 pb-4 space-y-1">
          {eventTypes.map((et) => (
            <div key={et.event_type} className="flex gap-2 text-xs">
              <code className="rounded bg-gray-100 px-1.5 py-0.5 text-orange-700 font-mono shrink-0">
                {et.event_type}
              </code>
              <span className="text-gray-500">{et.description}</span>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
