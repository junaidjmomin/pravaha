from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import uuid4
import os

from utils.database import Database, db
from utils.chatbot import ChatBot
from utils.vectorbase import PDFProcessor
from utils.bulkEmailSend import BulkEmailSender
from utils.call import _build_objection_summary
from langchain_groq import ChatGroq
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain


AUTOMATION_TYPES = {
    "summarize_transcript",
    "draft_proposal",
    "prepare_crm_note",
    "trigger_reminder",
    "manager_daily_brief",
}


def _db() -> Database:
    return Database("pravaha_app")


def _automations_collection():
    return _db().db["automations"]


def _runs_collection():
    return _db().db["automation_runs"]


def _serialize(doc: Dict[str, Any]) -> Dict[str, Any]:
    data = dict(doc)
    data.pop("_id", None)
    return data


def list_automations() -> List[Dict[str, Any]]:
    return list(_automations_collection().find({}, {"_id": 0}).sort("updated_at", -1))


def create_automation(payload: Dict[str, Any], created_by: str) -> Dict[str, Any]:
    now = datetime.utcnow()
    automation = {
        "automation_id": str(uuid4()),
        "name": payload["name"],
        "type": payload["type"],
        "description": payload.get("description", ""),
        "enabled": payload.get("enabled", True),
        "scope": payload.get("scope", {}),
        "schedule": payload.get("schedule", {}),
        "config": payload.get("config", {}),
        "created_by": created_by,
        "created_at": now,
        "updated_at": now,
        "last_run_at": None,
        "last_run_status": None,
    }
    _automations_collection().insert_one(automation)
    return _serialize(automation)


def get_automation(automation_id: str) -> Optional[Dict[str, Any]]:
    return _automations_collection().find_one({"automation_id": automation_id}, {"_id": 0})


def update_automation(automation_id: str, payload: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    update = {key: value for key, value in payload.items() if value is not None}
    if update:
        update["updated_at"] = datetime.utcnow()
        _automations_collection().update_one({"automation_id": automation_id}, {"$set": update})
    return get_automation(automation_id)


def toggle_automation(automation_id: str, enabled: bool) -> Optional[Dict[str, Any]]:
    _automations_collection().update_one(
        {"automation_id": automation_id},
        {"$set": {"enabled": enabled, "updated_at": datetime.utcnow()}},
    )
    return get_automation(automation_id)


def _build_result(automation: Dict[str, Any], input_data: Dict[str, Any]) -> Dict[str, Any]:
    """Execute automation and return real results based on type."""
    automation_type = automation.get("type")

    if automation_type == "summarize_transcript":
        return _run_summarize_transcript(automation, input_data)
    elif automation_type == "draft_proposal":
        return _run_draft_proposal(automation, input_data)
    elif automation_type == "prepare_crm_note":
        return _run_prepare_crm_note(automation, input_data)
    elif automation_type == "trigger_reminder":
        return _run_trigger_reminder(automation, input_data)
    elif automation_type == "manager_daily_brief":
        return _run_manager_daily_brief(automation, input_data)

    return {"message": "Automation executed", "input": input_data}


def _run_summarize_transcript(automation: Dict[str, Any], input_data: Dict[str, Any]) -> Dict[str, Any]:
    """Summarize a call transcript using Groq LLM."""
    try:
        # Get transcript from input or most recent call
        transcript = input_data.get("transcript")
        call_id = input_data.get("call_id")

        if not transcript and call_id:
            call_data = db.get_call_by_id(call_id)
            if call_data:
                transcript = call_data.get("transcript", "")

        if not transcript:
            return {"error": "No transcript available"}

        # Use Groq to generate structured summary
        llm = ChatGroq(
            model="llama-3.3-70b-versatile",
            temperature=0,
            groq_api_key=os.getenv("GROQ_API_KEY"),
        )

        prompt = PromptTemplate(
            input_variables=["transcript"],
            template="""Analyze this sales call transcript and provide a structured summary with:
1. Key topics discussed (list 3-5 bullet points)
2. Objections raised (if any)
3. Buying signals (if any)
4. Next steps agreed
5. Overall sentiment (positive/neutral/negative)

Transcript:
{transcript}

Provide a clear, concise summary."""
        )

        chain = LLMChain(llm=llm, prompt=prompt)
        summary = chain.run(transcript=transcript)

        return {
            "summary": summary,
            "call_id": call_id,
            "status": "completed"
        }
    except Exception as e:
        return {"error": str(e)}


def _run_draft_proposal(automation: Dict[str, Any], input_data: Dict[str, Any]) -> Dict[str, Any]:
    """Generate a new proposal draft using existing logic."""
    try:
        from routers.admin.generate_proposal import generate_proposal as gen_prop

        # Call the existing proposal generation logic
        result = gen_prop()

        return {
            "proposal_id": result.get("proposal_id"),
            "status": "generated",
            "title": result.get("title"),
            "created_at": datetime.utcnow().isoformat()
        }
    except Exception as e:
        return {"error": str(e)}


def _run_prepare_crm_note(automation: Dict[str, Any], input_data: Dict[str, Any]) -> Dict[str, Any]:
    """Prepare a CRM note from recent call activity."""
    try:
        call_id = input_data.get("call_id")

        if not call_id:
            return {"error": "call_id required"}

        # Fetch call summary
        call_data = db.get_call_by_id(call_id)
        if not call_data:
            return {"error": "Call not found"}

        # Build CRM note using existing logic
        from utils.hubspot import build_crm_note_body

        transcript = call_data.get("transcript", "")
        objections = _build_objection_summary(transcript)

        note_body = build_crm_note_body(
            call_summary=call_data.get("summary", ""),
            objections=objections,
            next_steps=call_data.get("next_steps", [])
        )

        return {
            "crm_note": note_body,
            "call_id": call_id,
            "status": "prepared"
        }
    except Exception as e:
        return {"error": str(e)}


def _run_trigger_reminder(automation: Dict[str, Any], input_data: Dict[str, Any]) -> Dict[str, Any]:
    """Send follow-up emails for stale proposals."""
    try:
        # Get stale proposals
        stale_proposals = db.get_stale_proposals(stale_hours=48)

        if not stale_proposals:
            return {"reminders_sent": 0, "proposal_ids": []}

        # Initialize email sender
        smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        smtp_port = int(os.getenv("SMTP_PORT", 587))
        smtp_username = os.getenv("SMTP_USERNAME", "")
        smtp_password = os.getenv("SMTP_PASSWORD", "")

        sender = BulkEmailSender(smtp_server, smtp_port, smtp_username, smtp_password)
        sender.connect()

        reminders_sent = 0
        proposal_ids = []

        # Send reminders for each stale proposal
        for proposal in stale_proposals:
            proposal_id = proposal.get("proposal_id")

            # Get buyer emails from sessions
            buyer_sessions = proposal.get("buyer_sessions", [])
            if not buyer_sessions:
                continue

            for session in buyer_sessions:
                buyer_email = session.get("buyer_email")
                buyer_name = session.get("buyer_name", "Prospect")

                if not buyer_email:
                    continue

                # Compose follow-up email
                subject = f"Follow-up: {proposal.get('title', 'Your Proposal')}"
                body = f"""Hi {buyer_name},

I wanted to follow up on the proposal we shared with you.

Do you have any questions or would you like to schedule a time to discuss further?

Looking forward to hearing from you!

Best regards,
Sales Team"""

                # Send email
                try:
                    sender.send_email(buyer_email, subject, body)
                    reminders_sent += 1
                    proposal_ids.append(proposal_id)

                    # Mark follow-up sent
                    db.mark_followup_sent(proposal_id)
                except Exception as email_error:
                    pass  # Log but continue with other proposals

        sender.connect()._connection.quit() if hasattr(sender, '_connection') else None

        return {
            "reminders_sent": reminders_sent,
            "proposal_ids": proposal_ids,
            "status": "completed"
        }
    except Exception as e:
        return {"error": str(e)}


def _run_manager_daily_brief(automation: Dict[str, Any], input_data: Dict[str, Any]) -> Dict[str, Any]:
    """Generate and save a manager's daily brief."""
    try:
        # Replicate daily_brief endpoint logic
        proposals = db.get_all_proposals_list()
        calls = db.get_recent_call_insights(limit=20)
        sync_log = db.get_sync_log(limit=20)
        email_data = db.get_email_insights(limit=10)

        proposal_views = sum(int(p.get("views", 0) or 0) for p in proposals)
        buyer_sessions = sum(len(p.get("buyer_sessions", []) or []) for p in proposals)

        # Summarize recent calls
        from routers.admin.intelligence import _summarise_calls
        recent_call_signals = _summarise_calls(calls)

        # Identify high-signal proposals
        high_signal_proposals = sorted(
            proposals,
            key=lambda proposal: (
                int(proposal.get("views", 0) or 0),
                len(proposal.get("buyer_sessions", []) or []),
            ),
            reverse=True,
        )[:5]

        # Build top risks and opportunities
        top_risks = []
        if "pricing" in recent_call_signals.get("top_objections", []):
            top_risks.append("Pricing objections are recurring in recent calls.")
        if "timeline" in recent_call_signals.get("top_objections", []):
            top_risks.append("Implementation timeline questions need a clearer answer.")
        if "competitor" in recent_call_signals.get("top_objections", []):
            top_risks.append("Competitive comparisons are active and need tighter positioning.")
        if not top_risks:
            top_risks.append("No major objection cluster surfaced in the recent call set.")

        top_opportunities = []
        if buyer_sessions > 0:
            top_opportunities.append("Buyer chat is active and can be mined for proposal improvements.")
        if proposal_views > 0:
            top_opportunities.append("Proposal engagement is happening and can be turned into follow-ups.")
        if "roi" in recent_call_signals.get("top_signals", []):
            top_opportunities.append("ROI language is showing up as a buying signal.")
        if not top_opportunities:
            top_opportunities.append("No strong upside signal surfaced yet; keep outbound motion active.")

        # Build summary briefs
        briefs = [
            f"Tracked {len(proposals)} proposals with {proposal_views} total views and {buyer_sessions} buyer sessions.",
            f"Recent call themes: {', '.join(recent_call_signals.get('top_objections', [])[:3]) or 'none'}.",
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

        brief_data = {
            "manager_id": input_data.get("user_id", "manager"),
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

        # Save to database
        db.save_daily_brief(
            user_id=input_data.get("user_id", "manager"),
            brief_data=brief_data
        )

        return {
            "brief_id": str(uuid4()),
            "date": datetime.utcnow().date().isoformat(),
            "summary": brief_data.get("summary"),
            "status": "completed"
        }
    except Exception as e:
        return {"error": str(e)}


def run_automation(automation_id: str, input_data: Dict[str, Any], triggered_by: str) -> Dict[str, Any]:
    automation = get_automation(automation_id)
    if not automation:
        raise ValueError("Automation not found")

    started_at = datetime.utcnow()
    status = "success"
    error: Optional[str] = None

    try:
        output = _build_result(automation, input_data)
    except Exception as exc:  # pragma: no cover
        status = "failed"
        error = str(exc)
        output = {"error": error}

    _automations_collection().update_one(
        {"automation_id": automation_id},
        {
            "$set": {
                "last_run_at": started_at,
                "last_run_status": status,
                "updated_at": started_at,
            }
        },
    )

    run_doc = {
        "run_id": str(uuid4()),
        "automation_id": automation_id,
        "automation_name": automation.get("name"),
        "automation_type": automation.get("type"),
        "input": input_data,
        "output": output,
        "status": status,
        "error": error,
        "triggered_by": triggered_by,
        "started_at": started_at,
        "completed_at": datetime.utcnow(),
    }
    _runs_collection().insert_one(run_doc)
    run_doc.pop("_id", None)
    return run_doc


def list_recent_runs(limit: int = 20, automation_id: Optional[str] = None) -> List[Dict[str, Any]]:
    query: Dict[str, Any] = {}
    if automation_id:
        query["automation_id"] = automation_id
    return list(_runs_collection().find(query, {"_id": 0}).sort("started_at", -1).limit(limit))
