"""
HubSpot CRM OAuth + sync log endpoints (mounted under /admin).
"""
import os
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
from utils.database import Database
from utils.hubspot import (
    get_oauth_url,
    exchange_code_for_tokens,
    get_portal_info,
    sync_buyer_to_crm,
    sync_call_to_crm,
)
from utils.auth import is_admin, get_current_user
from fastapi import Depends

router = APIRouter(prefix="/crm", tags=["admin"])


# ─── OAuth flow ──────────────────────────────────────────────────────────────

@router.get("/connect")
async def hubspot_connect(current_user: dict = Depends(get_current_user), _: str = Depends(is_admin)):
    """Redirect admin to HubSpot OAuth consent screen."""
    url = get_oauth_url(state=current_user.get("email", ""))
    return RedirectResponse(url)


@router.get("/callback")
async def hubspot_callback(code: str, request: Request, state: str = ""):
    """
    HubSpot redirects here with `?code=...` after the admin grants access.
    Exchanges the code for tokens and persists them.
    """
    try:
        token_data = exchange_code_for_tokens(code)
        access_token = token_data["access_token"]
        refresh_token = token_data.get("refresh_token", "")

        portal = get_portal_info(access_token)
        portal_id = str(portal.get("hub_id", ""))
        user_id = state or portal.get("user_id", "unknown")

        db = Database("pravaha_app")
        db.save_crm_tokens(user_id, "hubspot", access_token, refresh_token, portal_id)

        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
        return RedirectResponse(f"{frontend_url}/dashboard/settings?crm=connected")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"OAuth failed: {e}")


@router.delete("/disconnect")
async def hubspot_disconnect(current_user: dict = Depends(get_current_user), _: str = Depends(is_admin)):
    """Remove stored HubSpot tokens for the current user."""
    db = Database("pravaha_app")
    db.delete_crm_tokens(current_user["email"], "hubspot")
    return {"status": "disconnected"}


@router.get("/status")
async def crm_status(current_user: dict = Depends(get_current_user), _: str = Depends(is_admin)):
    """Check if HubSpot is connected for the current user."""
    db = Database("pravaha_app")
    tokens = db.get_crm_tokens(current_user["email"], "hubspot")
    if tokens:
        return {"connected": True, "portal_id": tokens.get("portal_id"), "connected_at": tokens.get("connected_at")}
    return {"connected": False}


# ─── Sync log ────────────────────────────────────────────────────────────────

@router.get("/sync_log")
async def get_sync_log(_: str = Depends(is_admin)):
    """Return the last 20 CRM sync events."""
    db = Database("pravaha_app")
    log = db.get_sync_log(limit=20)
    # Convert datetime objects to ISO strings for JSON serialisation
    for entry in log:
        if "timestamp" in entry and hasattr(entry["timestamp"], "isoformat"):
            entry["timestamp"] = entry["timestamp"].isoformat()
    return log


# ─── Manual sync triggers ────────────────────────────────────────────────────

class BuyerSyncRequest(BaseModel):
    user_id: str
    proposal_id: str
    buyer_name: str
    buyer_email: str
    questions_asked: int = 0


@router.post("/sync/buyer")
async def sync_buyer(_: str = Depends(is_admin), body: BuyerSyncRequest = None):
    """Manually push a buyer lead to HubSpot."""
    result = sync_buyer_to_crm(
        body.user_id, body.proposal_id, body.buyer_name, body.buyer_email, body.questions_asked
    )
    return result


class CallSyncRequest(BaseModel):
    user_id: str
    phone: str
    call_summary: str
    contact_name: str = ""


@router.post("/sync/call")
async def sync_call(_: str = Depends(is_admin), body: CallSyncRequest = None):
    """Manually push a call summary to HubSpot."""
    result = sync_call_to_crm(body.user_id, body.phone, body.call_summary, body.contact_name)
    return result
