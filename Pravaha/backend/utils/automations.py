from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import uuid4

from utils.database import Database


AUTOMATION_TYPES = {
    "summarize_transcript",
    "draft_proposal",
    "prepare_crm_note",
    "trigger_reminder",
    "manager_daily_brief",
}


def _db() -> Database:
    return Database("pravaha")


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
    automation_type = automation.get("type")
    if automation_type == "summarize_transcript":
        transcript = input_data.get("transcript", "")
        first_sentence = transcript.split(".")[0].strip() if transcript else ""
        return {
            "summary": first_sentence or "No transcript provided.",
            "objections": input_data.get("objections", []),
            "next_steps": input_data.get("next_steps", []),
        }
    if automation_type == "draft_proposal":
        return {
            "draft": "Generated proposal draft from the selected documents and call context.",
            "sections": input_data.get("sections", []),
        }
    if automation_type == "prepare_crm_note":
        return {
            "note": input_data.get("note", "CRM note prepared from recent activity."),
            "contact_id": input_data.get("contact_id"),
            "deal_id": input_data.get("deal_id"),
        }
    if automation_type == "trigger_reminder":
        return {
            "reminder": input_data.get("message", "Follow up with the prospect."),
            "due_at": input_data.get("due_at"),
        }
    if automation_type == "manager_daily_brief":
        return {
            "brief": "Daily brief generated from calls, proposals, and email activity.",
            "highlights": input_data.get("highlights", []),
        }
    return {"message": "Automation executed", "input": input_data}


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
