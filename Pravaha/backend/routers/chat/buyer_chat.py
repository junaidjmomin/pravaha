"""
Public buyer-facing chat endpoint — no authentication required.
Buyers access this via a shared proposal link and can ask questions
about the proposal content. The admin sees all buyer interactions.
"""
from datetime import datetime

from fastapi import APIRouter
from pydantic import BaseModel
from utils.chatbot import ChatBot
from utils.database import APP_DB_NAME, Database
from utils.hubspot import sync_buyer_to_crm
from utils.vectorbase import query_index

router = APIRouter(
    prefix="/proposal",
    tags=["proposal"],
)

# In-memory store for buyer chatbot sessions (keyed by proposal_id:session_id)
buyer_bots: dict = {}


class BuyerChatRequest(BaseModel):
    buyer_name: str
    buyer_email: str
    message: str
    session_id: str


@router.post("/{proposal_id}/chat")
async def buyer_chat(proposal_id: str, body: BuyerChatRequest):
    """
    No-auth endpoint. Buyers chat about the proposal.
    Stores the conversation in the proposal's buyer_sessions.
    """
    db = Database(APP_DB_NAME)

    # Verify proposal exists
    proposal = db.get_proposal_by_id(proposal_id)
    if not proposal:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Proposal not found")

    buyer_sessions = proposal.get("buyer_sessions") or []
    is_first_session = not any(session.get("session_id") == body.session_id for session in buyer_sessions)

    # Retrieve or create a buyer bot for this session
    bot_key = f"{proposal_id}:{body.session_id}"
    if bot_key not in buyer_bots:
        buyer_bots[bot_key] = ChatBot(role="user")

    bot = buyer_bots[bot_key]

    # Store buyer question
    db.add_buyer_message(
        proposal_id=proposal_id,
        session_id=body.session_id,
        buyer_name=body.buyer_name,
        buyer_email=body.buyer_email,
        role="user",
        content=body.message,
    )

    if is_first_session:
        try:
            sync_result = sync_buyer_to_crm(
                proposal.get("created_by", "admin"),
                proposal_id,
                body.buyer_name,
                body.buyer_email,
                1,
            )
            if sync_result.get("status") == "synced":
                db.proposals_col.update_one(
                    {"proposal_id": proposal_id, "buyer_sessions.session_id": body.session_id},
                    {
                        "$set": {
                            "buyer_sessions.$.hubspot_contact_id": sync_result.get("contact_id"),
                            "buyer_sessions.$.hubspot_deal_id": sync_result.get("deal_id"),
                            "buyer_sessions.$.hubspot_synced_at": datetime.utcnow(),
                            "buyer_sessions.$.hubspot_sync_status": "synced",
                        }
                    },
                )
        except Exception:
            pass

    # Retrieve context from vector store
    try:
        document_data = await query_index(body.message)
    except Exception:
        document_data = ""

    # Get AI response
    ai_response = bot.invoke(text=body.message, document_data=document_data[:600])

    # Store AI response
    db.add_buyer_message(
        proposal_id=proposal_id,
        session_id=body.session_id,
        buyer_name=body.buyer_name,
        buyer_email=body.buyer_email,
        role="assistant",
        content=ai_response,
    )

    return {"response": ai_response, "session_id": body.session_id}


@router.post("/{proposal_id}/view")
async def record_view(proposal_id: str):
    """Track when a buyer opens the proposal."""
    db = Database(APP_DB_NAME)
    db.increment_proposal_view(proposal_id)
    return {"status": "recorded"}


@router.get("/{proposal_id}")
async def get_proposal_public(proposal_id: str):
    """Return the proposal HTML for the public viewer."""
    db = Database(APP_DB_NAME)
    proposal = db.get_proposal_by_id(proposal_id)
    if not proposal:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Proposal not found")
    return {
        "proposal_id": proposal_id,
        "html_content": proposal.get("html_content", ""),
        "created_at": proposal.get("created_at"),
    }
