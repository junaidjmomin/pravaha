"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import {
  LuCopy,
  LuExternalLink,
  LuEye,
  LuMessageSquare,
  LuRefreshCw,
  LuSparkles,
  LuPenLine,
  LuCheckCircle2,
  LuXCircle,
  LuRotateCcw,
} from "react-icons/lu";
import { API_BASE_URL, getAuthHeaders } from "@/lib/api";

type ProposalRecord = {
  proposal_id: string;
  created_at?: string;
  status?: string;
  views?: number;
  buyer_sessions?: Array<{ buyer_name?: string; buyer_email?: string; messages?: Array<{ role?: string; content?: string }> }>;
  revision_suggestions?: RevisionSuggestion[];
};

type Engagement = {
  proposal_id: string;
  views: number;
  unique_buyers: number;
  buyer_sessions: Array<{
    buyer_name?: string;
    buyer_email?: string;
    questions_asked?: number;
    messages?: Array<{ role?: string; content?: string; timestamp?: string }>;
  }>;
};

type RevisionSuggestion = {
  suggestion_id: string;
  section_name?: string;
  status?: string;
  reason?: string;
  source_questions?: string[];
  suggested_copy?: string;
  created_at?: string;
  applied_at?: string;
  dismissed_at?: string;
};

export default function ProposalsPage() {
  const [proposals, setProposals] = useState<ProposalRecord[]>([]);
  const [engagement, setEngagement] = useState<Engagement | null>(null);
  const [suggestions, setSuggestions] = useState<RevisionSuggestion[]>([]);
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [mutatingSuggestionId, setMutatingSuggestionId] = useState<string | null>(null);
  const [generatingSuggestions, setGeneratingSuggestions] = useState(false);
  const [regeneratingSection, setRegeneratingSection] = useState("");
  const router = useRouter();

  const headers = () => ({
    ...getAuthHeaders(),
    Accept: "application/json",
  });

  const refresh = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/proposals`, { headers: headers() });
      const nextProposals = Array.isArray(response.data) ? response.data : [];
      setProposals(nextProposals);

      const nextSelected = selectedProposalId || nextProposals[0]?.proposal_id || null;
      if (nextSelected) {
        setSelectedProposalId(nextSelected);
        await loadEngagement(nextSelected);
        await loadSuggestions(nextSelected);
      }
    } catch (error: any) {
      if (error?.response?.status === 401) {
        router.push("/sign-in");
      } else {
        toast.error("Unable to load proposals.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadEngagement = async (proposalId: string) => {
    setSelectedProposalId(proposalId);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/proposals/${proposalId}/engagement`, { headers: headers() });
      setEngagement(response.data);
    } catch {
      setEngagement(null);
      toast.error("Could not load engagement details.");
    }
  };

  const loadSuggestions = async (proposalId: string) => {
    setSuggestionsLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/proposals/${proposalId}/revision-suggestions`, {
        headers: headers(),
      });
      setSuggestions(Array.isArray(response.data?.revision_suggestions) ? response.data.revision_suggestions : []);
    } catch {
      setSuggestions([]);
    } finally {
      setSuggestionsLoading(false);
    }
  };

  const generateSuggestions = async (proposalId: string, force = false) => {
    setGeneratingSuggestions(true);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/admin/proposals/${proposalId}/revision-suggestions/generate`,
        { force },
        { headers: headers() }
      );
      const nextSuggestions = Array.isArray(response.data?.revision_suggestions) ? response.data.revision_suggestions : [];
      setSuggestions(nextSuggestions);
      toast.success(response.data?.message || `Generated ${nextSuggestions.length} suggestion(s).`);
      await refreshProposalMetadata(proposalId);
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Failed to generate suggestions.");
    } finally {
      setGeneratingSuggestions(false);
    }
  };

  const refreshProposalMetadata = async (proposalId: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/proposals`, { headers: headers() });
      const nextProposals = Array.isArray(response.data) ? response.data : [];
      setProposals(nextProposals);
      const nextSelected = nextProposals.find((proposal: ProposalRecord) => proposal.proposal_id === proposalId);
      if (nextSelected) {
        setSelectedProposalId(nextSelected.proposal_id);
      }
    } catch {
      // Keep existing local state if metadata refresh fails.
    }
  };

  const applySuggestion = async (proposalId: string, suggestionId: string) => {
    setMutatingSuggestionId(suggestionId);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/admin/proposals/${proposalId}/revision-suggestions/${suggestionId}/apply`,
        {},
        { headers: headers() }
      );
      toast.success(response.data?.message || "Suggestion applied.");
      await loadSuggestions(proposalId);
      await refreshProposalMetadata(proposalId);
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Could not apply suggestion.");
    } finally {
      setMutatingSuggestionId(null);
    }
  };

  const dismissSuggestion = async (proposalId: string, suggestionId: string) => {
    setMutatingSuggestionId(suggestionId);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/admin/proposals/${proposalId}/revision-suggestions/${suggestionId}/dismiss`,
        {},
        { headers: headers() }
      );
      toast.success(response.data?.message || "Suggestion dismissed.");
      await loadSuggestions(proposalId);
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Could not dismiss suggestion.");
    } finally {
      setMutatingSuggestionId(null);
    }
  };

  const regenerateSection = async (proposalId: string, sectionName: string) => {
    if (!sectionName.trim()) {
      toast.error("Enter a section name.");
      return;
    }
    setRegeneratingSection(sectionName);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/admin/proposals/${proposalId}/regenerate-section`,
        { section_name: sectionName },
        { headers: headers() }
      );
      toast.success(`Regenerated ${response.data?.section_name || sectionName}.`);
      await loadSuggestions(proposalId);
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Could not regenerate section.");
    } finally {
      setRegeneratingSection("");
    }
  };

  const copyLink = async (proposalId: string) => {
    const url = `${window.location.origin}/proposal/${proposalId}`;
    await navigator.clipboard.writeText(url);
    toast.success("Public link copied.");
  };

  const openPublicProposal = (proposalId: string) => {
    window.open(`/proposal/${proposalId}`, "_blank", "noopener,noreferrer");
  };

  const loadProposal = async (proposalId: string) => {
    await loadEngagement(proposalId);
    await loadSuggestions(proposalId);
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <section className="rounded-2xl border-2 border-black bg-white p-6 shadow-[8px_8px_0px_#000]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Proposal Ops</p>
            <h1 className="mt-2 text-3xl font-black text-slate-950">Public proposals and buyer engagement</h1>
            <p className="mt-2 text-sm font-medium text-slate-600">
              Track proposal views, open the buyer-facing page, and inspect the chat transcript by proposal.
            </p>
          </div>
          <button
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-slate-100 px-4 py-2 text-sm font-black shadow-[4px_4px_0px_#000] transition-transform hover:translate-x-[2px] hover:translate-y-[2px]"
          >
            <LuRefreshCw size={14} />
            Refresh
          </button>
        </div>

        <div className="mt-6 space-y-4">
          {loading && !proposals.length ? (
            <div className="rounded-xl border-2 border-dashed border-black bg-slate-50 p-6 text-sm font-medium text-slate-500">
              Loading proposals...
            </div>
          ) : proposals.length ? (
            proposals.map((proposal) => {
              const active = proposal.proposal_id === selectedProposalId;
              const buyers = proposal.buyer_sessions?.length ?? 0;
              const messages = proposal.buyer_sessions?.reduce((count, session) => count + (session.messages?.length ?? 0), 0) ?? 0;
              const proposalSuggestions = active ? suggestions : [];

              return (
                <div
                  key={proposal.proposal_id}
                  onClick={() => loadProposal(proposal.proposal_id)}
                  role="button"
                  tabIndex={0}
                  className={`w-full rounded-2xl border-2 border-black p-4 text-left shadow-[6px_6px_0px_#000] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] ${
                    active ? "bg-amber-200" : "bg-white"
                  }`}
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="text-lg font-black text-slate-950">{proposal.proposal_id}</div>
                      <div className="mt-1 text-xs font-black uppercase tracking-[0.25em] text-slate-500">
                        {proposal.status || "active"} {proposal.created_at ? `- ${new Date(proposal.created_at).toLocaleString()}` : ""}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs font-black">
                      <span className="rounded-full border-2 border-black bg-cyan-200 px-3 py-1">Views: {proposal.views ?? 0}</span>
                      <span className="rounded-full border-2 border-black bg-emerald-200 px-3 py-1">Buyers: {buyers}</span>
                      <span className="rounded-full border-2 border-black bg-rose-200 px-3 py-1">Messages: {messages}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <span className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-slate-100 px-3 py-2 text-sm font-black">
                      <LuMessageSquare size={14} />
                      Buyer chat enabled
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-slate-100 px-3 py-2 text-sm font-black">
                      <LuEye size={14} />
                      Engagement tracking
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-slate-100 px-3 py-2 text-sm font-black">
                      <LuSparkles size={14} />
                      Suggestions: {proposalSuggestions.length || proposal.revision_suggestions?.length || 0}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        copyLink(proposal.proposal_id);
                      }}
                      className="rounded-xl border-2 border-black bg-white px-3 py-2 text-sm font-black shadow-[4px_4px_0px_#000]"
                    >
                      <LuCopy className="mr-2 inline-block" size={14} />
                      Copy link
                    </button>
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        openPublicProposal(proposal.proposal_id);
                      }}
                      className="rounded-xl border-2 border-black bg-black px-3 py-2 text-sm font-black text-white shadow-[4px_4px_0px_#000]"
                    >
                      <LuExternalLink className="mr-2 inline-block" size={14} />
                      Open public view
                    </button>
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        loadProposal(proposal.proposal_id);
                      }}
                      className="rounded-xl border-2 border-black bg-[#E0F2FE] px-3 py-2 text-sm font-black shadow-[4px_4px_0px_#000]"
                    >
                      <LuSparkles className="mr-2 inline-block" size={14} />
                      View suggestions
                    </button>
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        generateSuggestions(proposal.proposal_id, true);
                      }}
                      className="rounded-xl border-2 border-black bg-[#FDE68A] px-3 py-2 text-sm font-black shadow-[4px_4px_0px_#000]"
                    >
                      <LuRotateCcw className="mr-2 inline-block" size={14} />
                      Generate
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-xl border-2 border-dashed border-black bg-slate-50 p-6 text-sm font-medium text-slate-500">
              No proposals have been generated yet. Use the PDF page to generate one from selected documents.
            </div>
          )}
        </div>
      </section>

      <aside className="rounded-2xl border-2 border-black bg-white p-6 shadow-[8px_8px_0px_#000]">
        <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Engagement</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Buyer activity</h2>
        {engagement ? (
          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-3 gap-3 text-center text-sm font-black">
              <div className="rounded-xl border-2 border-black bg-cyan-200 p-3">
                <div className="text-2xl">{engagement.views}</div>
                <div className="text-xs uppercase tracking-[0.2em]">Views</div>
              </div>
              <div className="rounded-xl border-2 border-black bg-emerald-200 p-3">
                <div className="text-2xl">{engagement.unique_buyers}</div>
                <div className="text-xs uppercase tracking-[0.2em]">Buyers</div>
              </div>
              <div className="rounded-xl border-2 border-black bg-amber-200 p-3">
                <div className="text-2xl">{engagement.buyer_sessions.reduce((count, session) => count + (session.questions_asked ?? 0), 0)}</div>
                <div className="text-xs uppercase tracking-[0.2em]">Questions</div>
              </div>
            </div>

            <div className="space-y-3">
              {engagement.buyer_sessions.length ? (
                engagement.buyer_sessions.map((session, index) => (
                  <div key={`${session.buyer_email || session.buyer_name || index}`} className="rounded-2xl border-2 border-black bg-slate-50 p-4 shadow-[4px_4px_0px_#000]">
                    <div className="text-sm font-black text-slate-950">{session.buyer_name || "Anonymous buyer"}</div>
                    <div className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{session.buyer_email || "No email"}</div>
                    <div className="mt-2 text-sm font-medium text-slate-700">{session.questions_asked ?? 0} questions asked</div>
                    <div className="mt-3 space-y-2">
                      {session.messages?.slice(-3).map((message, messageIndex) => (
                        <div key={`${messageIndex}-${message.role}`} className="rounded-xl border-2 border-black bg-white px-3 py-2 text-xs font-medium text-slate-700">
                          <span className="mr-2 font-black uppercase tracking-[0.2em] text-slate-500">{message.role}</span>
                          {message.content}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border-2 border-dashed border-black bg-slate-50 p-4 text-sm font-medium text-slate-500">
                  No buyer chats yet.
                </div>
              )}
            </div>

            <div className="rounded-2xl border-2 border-black bg-[#F8FAFC] p-4 shadow-[4px_4px_0px_#000]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Revision suggestions</div>
                  <div className="mt-1 text-sm font-medium text-slate-600">
                    Generate, review, apply, or dismiss proposal improvements from buyer questions.
                  </div>
                </div>
                <button
                  onClick={() => loadSuggestions(engagement.proposal_id)}
                  className="rounded-xl border-2 border-black bg-white px-3 py-2 text-xs font-black shadow-[3px_3px_0px_#000]"
                >
                  <LuRefreshCw className="mr-2 inline-block" size={13} />
                  Reload
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => generateSuggestions(engagement.proposal_id, false)}
                  disabled={generatingSuggestions}
                  className="rounded-xl border-2 border-black bg-[#C4B5FD] px-3 py-2 text-xs font-black shadow-[3px_3px_0px_#000] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LuSparkles className="mr-2 inline-block" size={13} />
                  {generatingSuggestions ? "Generating..." : "Generate suggestions"}
                </button>
                <div className="flex-1 rounded-xl border-2 border-black bg-white px-3 py-2 shadow-[3px_3px_0px_#000]">
                  <div className="flex gap-2">
                    <input
                      value={regeneratingSection}
                      onChange={(event) => setRegeneratingSection(event.target.value)}
                      placeholder="pricing, timeline, integration..."
                      className="min-w-0 flex-1 bg-transparent text-xs font-semibold outline-none"
                    />
                    <button
                      onClick={() => regenerateSection(engagement.proposal_id, regeneratingSection)}
                      disabled={!regeneratingSection.trim()}
                      className="rounded-lg border-2 border-black bg-[#DBEAFE] px-3 py-1 text-xs font-black shadow-[2px_2px_0px_#000] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <LuPenLine className="mr-1 inline-block" size={12} />
                      Regenerate
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {suggestionsLoading && !suggestions.length ? (
                  <div className="rounded-xl border-2 border-dashed border-black bg-white p-4 text-sm font-medium text-slate-500">
                    Loading suggestions...
                  </div>
                ) : suggestions.length ? (
                  suggestions.map((suggestion) => (
                    <div key={suggestion.suggestion_id} className="rounded-2xl border-2 border-black bg-white p-4 shadow-[4px_4px_0px_#000]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-black text-slate-950">
                          {suggestion.section_name || "general"}
                        </div>
                        <span className={`rounded-full border-2 border-black px-2 py-1 text-[10px] font-black uppercase tracking-[0.2em] ${
                          suggestion.status === "applied"
                            ? "bg-emerald-200"
                            : suggestion.status === "dismissed"
                              ? "bg-rose-200"
                              : "bg-amber-200"
                        }`}>
                          {suggestion.status || "open"}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-medium leading-6 text-slate-700">{suggestion.reason}</p>
                      {!!suggestion.source_questions?.length && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {suggestion.source_questions.slice(0, 3).map((question) => (
                            <span key={question} className="rounded-full border-2 border-black bg-slate-100 px-2 py-1 text-[11px] font-semibold">
                              {question}
                            </span>
                          ))}
                        </div>
                      )}
                      {suggestion.suggested_copy && (
                        <div className="mt-3 rounded-xl border-2 border-black bg-[#FFFDF7] p-3 text-sm font-medium leading-6 text-slate-800">
                          {suggestion.suggested_copy}
                        </div>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          onClick={() => applySuggestion(engagement.proposal_id, suggestion.suggestion_id)}
                          disabled={mutatingSuggestionId === suggestion.suggestion_id || suggestion.status === "applied"}
                          className="rounded-xl border-2 border-black bg-emerald-200 px-3 py-2 text-xs font-black shadow-[3px_3px_0px_#000] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <LuCheckCircle2 className="mr-2 inline-block" size={13} />
                          {mutatingSuggestionId === suggestion.suggestion_id ? "Applying..." : "Apply"}
                        </button>
                        <button
                          onClick={() => dismissSuggestion(engagement.proposal_id, suggestion.suggestion_id)}
                          disabled={mutatingSuggestionId === suggestion.suggestion_id || suggestion.status === "dismissed"}
                          className="rounded-xl border-2 border-black bg-rose-200 px-3 py-2 text-xs font-black shadow-[3px_3px_0px_#000] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <LuXCircle className="mr-2 inline-block" size={13} />
                          {mutatingSuggestionId === suggestion.suggestion_id ? "Saving..." : "Dismiss"}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border-2 border-dashed border-black bg-white p-4 text-sm font-medium text-slate-500">
                    No suggestions yet. Generate them from buyer questions or reload if they already exist.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border-2 border-dashed border-black bg-slate-50 p-4 text-sm font-medium text-slate-500">
            Select a proposal to inspect buyer engagement.
          </div>
        )}
      </aside>
    </div>
  );
}
