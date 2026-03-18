"use client";

import { API_BASE_URL, getAuthHeaders } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import axios from "axios";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

type SendResult = {
  recipient: string;
  status: "sent" | "failed";
  error?: string;
};

const DEFAULT_BODY = `Hi {name},

We hope this message finds you well. We have something special that we think you'll really enjoy.

Read the proposal and ask questions here:
{app_url}/chat

Best regards,
Pravaha Team`;

const LOCAL_PREVIEW_NAME = "prospect";

export function EmailPage() {
  const [recipients, setRecipients] = useState("");
  const [subject, setSubject] = useState("Pravaha follow-up");
  const [body, setBody] = useState(DEFAULT_BODY);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    total_sent: number;
    successful: number;
    failed: number;
    results: SendResult[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recipientList = useMemo(
    () =>
      recipients
        .split(/[,\n]/)
        .map((entry) => entry.trim())
        .filter(Boolean),
    [recipients]
  );

  const previewBody = useMemo(() => {
    const appUrl =
      typeof window === "undefined" ? "http://localhost:3000" : window.location.origin;

    return body
      .replaceAll("{name}", LOCAL_PREVIEW_NAME)
      .replaceAll("{id}", "preview-id")
      .replaceAll("{app_url}", appUrl);
  }, [body]);

  const sendBulkMail = async () => {
    if (!recipientList.length) {
      toast.error("Add at least one recipient");
      return;
    }

    if (!subject.trim() || !body.trim()) {
      toast.error("Subject and body are required");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/admin/send_bulk_email`,
        {
          recipients: recipientList,
          subject: subject.trim(),
          body: body.trim(),
        },
        {
          headers: getAuthHeaders(),
        }
      );

      setResult(response.data);

      const { successful = 0, failed = 0 } = response.data || {};
      toast.success(`Sent ${successful} email${successful === 1 ? "" : "s"}${failed ? `, ${failed} failed` : ""}`);
    } catch (err: any) {
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        "Failed to send emails";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-full w-full max-w-6xl flex-col gap-6 px-4 py-6 text-slate-950">
      <section className="rounded-[28px] border-2 border-black bg-[linear-gradient(135deg,#F9F5EE_0%,#FFF6D6_100%)] p-6 shadow-[10px_10px_0_#000]">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-black uppercase tracking-[0.25em] text-orange-700">Mass Mail</p>
          <h1 className="text-4xl font-black leading-tight">Send campaign email locally against the backend API.</h1>
          <p className="max-w-2xl text-sm font-medium text-slate-700">
            Build a recipient list, preview the message, and send through the local FastAPI backend. The template supports
            <code className="mx-1 rounded bg-black px-1 py-0.5 text-xs font-black text-white">{`{name}`}</code>,
            <code className="mx-1 rounded bg-black px-1 py-0.5 text-xs font-black text-white">{`{id}`}</code>, and
            <code className="mx-1 rounded bg-black px-1 py-0.5 text-xs font-black text-white">{`{app_url}`}</code>{" "}
            placeholders.
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[28px] border-2 border-black bg-white p-5 shadow-[8px_8px_0_#000]">
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-black uppercase tracking-[0.2em]">Recipients</label>
              <Input
                value={recipients}
                onChange={(e) => setRecipients(e.target.value)}
                placeholder="name@company.com, other@company.com"
                className="border-2 border-black bg-[#FFFDF7] font-medium shadow-[4px_4px_0_#000] focus-visible:ring-0"
              />
              <p className="mt-2 text-xs font-medium text-slate-600">Comma or newline separated. {recipientList.length} parsed.</p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-black uppercase tracking-[0.2em]">Subject</label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject"
                className="border-2 border-black bg-[#FFFDF7] font-medium shadow-[4px_4px_0_#000] focus-visible:ring-0"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-black uppercase tracking-[0.2em]">Body</label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={16}
                className="min-h-[320px] border-2 border-black bg-[#FFFDF7] font-medium shadow-[4px_4px_0_#000] focus-visible:ring-0"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                onClick={sendBulkMail}
                disabled={loading}
                className="border-2 border-black bg-lime-300 px-5 py-2 font-black text-black shadow-[4px_4px_0_#000] transition-transform hover:translate-x-0.5 hover:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Sending..." : "Send Bulk Mail"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setRecipients("");
                  setSubject("Pravaha follow-up");
                  setBody(DEFAULT_BODY);
                  setResult(null);
                  setError(null);
                }}
                className="border-2 border-black bg-white px-5 py-2 font-black text-black shadow-[4px_4px_0_#000]"
              >
                Reset
              </Button>
            </div>

            {error && (
              <div className="rounded-2xl border-2 border-black bg-red-100 p-4 shadow-[4px_4px_0_#000]">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-red-800">Send failed</p>
                <p className="mt-1 text-sm font-medium text-red-900">{error}</p>
              </div>
            )}

            {result && (
              <div className="rounded-2xl border-2 border-black bg-emerald-100 p-4 shadow-[4px_4px_0_#000]">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-900">Delivery report</p>
                <div className="mt-3 grid grid-cols-3 gap-3 text-center text-sm font-black">
                  <div className="rounded-xl border-2 border-black bg-white p-3 shadow-[3px_3px_0_#000]">
                    <div className="text-2xl">{result.total_sent}</div>
                    <div className="text-xs uppercase tracking-[0.2em]">Total</div>
                  </div>
                  <div className="rounded-xl border-2 border-black bg-white p-3 shadow-[3px_3px_0_#000]">
                    <div className="text-2xl text-emerald-700">{result.successful}</div>
                    <div className="text-xs uppercase tracking-[0.2em]">Sent</div>
                  </div>
                  <div className="rounded-xl border-2 border-black bg-white p-3 shadow-[3px_3px_0_#000]">
                    <div className="text-2xl text-red-700">{result.failed}</div>
                    <div className="text-xs uppercase tracking-[0.2em]">Failed</div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {result.results.map((item) => (
                    <div key={item.recipient} className="flex items-center justify-between rounded-xl border-2 border-black bg-white px-3 py-2 text-sm shadow-[3px_3px_0_#000]">
                      <span className="font-medium">{item.recipient}</span>
                      <span className={item.status === "sent" ? "font-black text-emerald-700" : "font-black text-red-700"}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-[28px] border-2 border-black bg-[#DDF7FF] p-5 shadow-[8px_8px_0_#000]">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-sky-900">Live preview</p>
            <div className="mt-4 rounded-2xl border-2 border-black bg-white p-4 shadow-[4px_4px_0_#000]">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">To</p>
              <p className="mt-1 break-all text-sm font-medium">{recipientList[0] || "recipient@example.com"}</p>
              <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-slate-500">Subject</p>
              <p className="mt-1 text-sm font-black">{subject || "(empty subject)"}</p>
              <div className="mt-4 border-t-2 border-dashed border-slate-300 pt-4">
                <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-6 text-slate-800">
                  {previewBody}
                </pre>
              </div>
            </div>
          </section>

          <section className="rounded-[28px] border-2 border-black bg-[#FFF0C8] p-5 shadow-[8px_8px_0_#000]">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-900">Template tips</p>
            <ul className="mt-3 space-y-2 text-sm font-medium text-slate-800">
              <li>{`{name}`}: recipient local-part for personalization</li>
              <li>{`{id}`}: unique id for proposal or chat links</li>
              <li>{`{app_url}`}: frontend base URL from the backend environment</li>
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}
