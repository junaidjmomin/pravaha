"""
Admin intelligence endpoints for actionable sales ops summaries.
"""

from collections import Counter, defaultdict
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends

from utils.auth import is_admin
from utils.database import Database

router = APIRouter(prefix="/intelligence", tags=["admin-intelligence"])


def _normalise_text(value: Any) -> str:
    if value is None:
        return ""
    if isinstance(value, str):
        return value
    return str(value)


def _extract_signals(text: str) -> List[str]:
    text_lower = text.lower()
    signals: List[str] = []

    signal_map = {
        "pricing": ["price", "pricing", "budget", "expensive", "cost"],
        "timeline": ["timeline", "time", "soon", "delay", "implementation"],
        "competitor": ["competitor", "alternative", "existing vendor", "already use"],
        "integration": ["integration", "crm", "hubspot", "salesforce", "api"],
        "security": ["security", "compliance", "gdpr", "privacy"],
        "roi": ["roi", "return", "value", "impact", "outcome"],
        "onboarding": ["onboarding", "setup", "training", "adoption"],
    }

    for label, tokens in signal_map.items():
        if any(token in text_lower for token in tokens):
            signals.append(label)

    return signals


def _summarise_calls(calls: List[Dict[str, Any]]) -> Dict[str, Any]:
    objection_counter: Counter[str] = Counter()
    signal_counter: Counter[str] = Counter()
    recent_highlights: List[str] = []

    for call in calls:
        summary = _normalise_text(call.get("summary"))
        transcript = _normalise_text(call.get("transcript"))
        text = f"{summary}\n{transcript}"
        for signal in _extract_signals(text):
            signal_counter[signal] += 1
            if signal in {"pricing", "timeline", "competitor", "integration", "security"}:
                objection_counter[signal] += 1
        if summary:
            recent_highlights.append(summary[:220])

    top_signals = [item for item, _ in signal_counter.most_common(5)]
    top_objections = [item for item, _ in objection_counter.most_common(5)]

    return {
        "top_signals": top_signals,
        "top_objections": top_objections,
        "recent_highlights": recent_highlights[:5],
    }


def _next_best_action_from_signals(signals: Dict[str, Any], proposals: List[Dict[str, Any]]) -> Dict[str, Any]:
    proposal_count = len(proposals)
    total_views = sum(int(p.get("views", 0) or 0) for p in proposals)
    total_buyer_sessions = sum(len(p.get("buyer_sessions", []) or []) for p in proposals)
    top_objections = signals.get("top_objections", [])
    top_signals = signals.get("top_signals", [])

    if "pricing" in top_objections:
        return {
            "action": "Send pricing clarification and ROI follow-up",
            "why": "Recent calls show pricing concerns; reinforcing value should unblock the deal.",
            "urgency": "high",
        }

    if "timeline" in top_objections:
        return {
            "action": "Share implementation timeline and onboarding plan",
            "why": "Timeline objections suggest the buyer needs a concrete delivery path.",
            "urgency": "high",
        }

    if total_buyer_sessions > 0 and total_views >= max(1, proposal_count * 2):
        return {
            "action": "Review proposal revisions for repeated buyer questions",
            "why": "Proposal engagement is active enough to justify tightening the response copy.",
            "urgency": "medium",
        }

    if "competitor" in top_objections:
        return {
            "action": "Send competitive differentiation note",
            "why": "Prospects are comparing vendors and need a crisp positioning message.",
            "urgency": "high",
        }

    if "roi" in top_signals:
        return {
            "action": "Send ROI calculator and case study",
            "why": "ROI language in the latest conversations is a positive buying signal.",
            "urgency": "medium",
        }

    return {
        "action": "Schedule a follow-up and confirm next decision date",
        "why": "No urgent blockers surfaced, so the safest move is to keep the deal warm.",
        "urgency": "medium",
    }


@router.get("/email_insights")
async def email_insights(_: str = Depends(is_admin)):
    """Return aggregated insights from recent email campaigns for cross-channel use."""
    db = Database("pravaha_app")
    return db.get_email_insights(limit=20)


@router.get("/next_best_action")
async def next_best_action(rep_id: Optional[str] = None, _: str = Depends(is_admin)):
    db = Database("pravaha_app")
    proposals = db.get_all_proposals_list()
    calls = db.get_recent_call_insights(limit=10)
    signals = _summarise_calls(calls)
    recommendation = _next_best_action_from_signals(signals, proposals)

    return {
        "rep_id": rep_id,
        "action": recommendation["action"],
        "why": recommendation["why"],
        "urgency": recommendation["urgency"],
        "signals": signals,
        "proposal_count": len(proposals),
        "total_views": sum(int(p.get("views", 0) or 0) for p in proposals),
        "total_buyer_sessions": sum(len(p.get("buyer_sessions", []) or []) for p in proposals),
        "generated_at": datetime.utcnow(),
    }


@router.get("/daily_brief")
async def daily_brief(manager_id: Optional[str] = None, _: str = Depends(is_admin)):
    db = Database("pravaha_app")
    proposals = db.get_all_proposals_list()
    calls = db.get_recent_call_insights(limit=20)
    sync_log = db.get_sync_log(limit=20)
    email_data = db.get_email_insights(limit=10)

    proposal_views = sum(int(p.get("views", 0) or 0) for p in proposals)
    buyer_sessions = sum(len(p.get("buyer_sessions", []) or []) for p in proposals)
    recent_call_signals = _summarise_calls(calls)

    high_signal_proposals = sorted(
        proposals,
        key=lambda proposal: (
            int(proposal.get("views", 0) or 0),
            len(proposal.get("buyer_sessions", []) or []),
        ),
        reverse=True,
    )[:5]

    top_risks = []
    if "pricing" in recent_call_signals["top_objections"]:
        top_risks.append("Pricing objections are recurring in recent calls.")
    if "timeline" in recent_call_signals["top_objections"]:
        top_risks.append("Implementation timeline questions need a clearer answer.")
    if "competitor" in recent_call_signals["top_objections"]:
        top_risks.append("Competitive comparisons are active and need tighter positioning.")
    if not top_risks:
        top_risks.append("No major objection cluster surfaced in the recent call set.")

    top_opportunities = []
    if buyer_sessions > 0:
        top_opportunities.append("Buyer chat is active and can be mined for proposal improvements.")
    if proposal_views > 0:
        top_opportunities.append("Proposal engagement is happening and can be turned into follow-ups.")
    if "roi" in recent_call_signals["top_signals"]:
        top_opportunities.append("ROI language is showing up as a buying signal.")
    if not top_opportunities:
        top_opportunities.append("No strong upside signal surfaced yet; keep outbound motion active.")

    briefs = [
        f"Tracked {len(proposals)} proposals with {proposal_views} total views and {buyer_sessions} buyer sessions.",
        f"Recent call themes: {', '.join(recent_call_signals['top_objections'][:3]) or 'none'}.",
    ]
    if sync_log:
        successful_syncs = sum(1 for item in sync_log if item.get("status") == "success")
        briefs.append(f"{successful_syncs} recent sync events completed successfully.")
    if email_data.get("total_campaigns"):
        email_themes = [t["theme"] for t in email_data.get("themes", [])[:3]]
        briefs.append(
            f"{email_data['total_campaigns']} email campaigns sent ({email_data['total_sent']} emails). "
            f"Top themes: {', '.join(email_themes) or 'general outreach'}."
        )

    return {
        "manager_id": manager_id,
        "summary": " ".join(briefs),
        "top_risks": top_risks,
        "top_opportunities": top_opportunities,
        "reps_needing_attention": [],
        "deals_most_likely_to_move": [
            {
                "proposal_id": proposal.get("proposal_id"),
                "views": proposal.get("views", 0),
                "buyer_sessions": len(proposal.get("buyer_sessions", []) or []),
            }
            for proposal in high_signal_proposals
        ],
        "recent_call_signals": recent_call_signals,
        "email_insights": email_data,
        "sync_events": sync_log,
        "generated_at": datetime.utcnow(),
    }
