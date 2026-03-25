"""
Public buyer-facing chat endpoint — no authentication required.
Buyers access this via a shared proposal link and can ask questions
about the proposal content. The admin sees all buyer interactions.
"""
from fastapi import APIRouter
from pydantic import BaseModel
from utils.chatbot import ChatBot
from utils.database import Database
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
    db = Database("pravaha_app")

    # Verify proposal exists
    proposal = db.get_proposal_by_id(proposal_id)
    if not proposal:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Proposal not found")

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
    db = Database("pravaha_app")
    db.increment_proposal_view(proposal_id)
    return {"status": "recorded"}


@router.get("/{proposal_id}")
async def get_proposal_public(proposal_id: str):
    """Return the proposal HTML for the public viewer."""
    db = Database("pravaha_app")
    proposal = db.get_proposal_by_id(proposal_id)
    if not proposal:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Proposal not found")
    return {
        "proposal_id": proposal_id,
        "html_content": proposal.get("html_content", ""),
        "created_at": proposal.get("created_at"),
    }
