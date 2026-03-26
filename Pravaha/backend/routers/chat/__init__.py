import uuid
from datetime import datetime

from fastapi import Depends, Request
from fastapi.routing import APIRouter
from utils.chatbot import ChatBot
from utils.database import APP_DB_NAME, Database
from utils.auth import ACCESS_TOKEN_COOKIE_NAME, SECRET_KEY, ALGORITHM, get_current_user
from jose import jwt, JWTError

from .response import respond

router = APIRouter(
    prefix="/chat",
    tags=["chat"],
    responses={404: {"description": "Not found"}},
)

chatbots = {}


def _chatbot_key(request: Request, current_user: dict, role: str | None = None) -> str:
    session_id = request.session.get("session_id")
    if not session_id:
        session_id = str(uuid.uuid4())
        request.session["session_id"] = session_id

    resolved_role = role or current_user.get("role") or "user"
    owner = current_user.get("email") or current_user.get("username") or "unknown"
    return f"{session_id}:{owner}:{resolved_role}"


def get_role_from_request(request: Request) -> str:
    """Extract user role from Bearer token in Authorization header."""
    auth_header = request.headers.get("Authorization", "")
    token = ""
    if auth_header.startswith("Bearer "):
        token = auth_header[7:]
    else:
        token = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME, "")

    if token:
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            return payload.get("role", "user")
        except JWTError:
            pass
    return "user"


def get_chatbot(request: Request, current_user: dict = Depends(get_current_user)):
    role = current_user.get("role") or "user"
    key = _chatbot_key(request, current_user, role=role)
    if key not in chatbots:
        chatbots[key] = ChatBot(role=role)
    return chatbots[key]


@router.get("/")
async def check():
    return {"message": "Hello World"}


@router.post("/response")
async def response(query: str, request: Request, current_user: dict = Depends(get_current_user), chatbot=Depends(get_chatbot)):
    db = Database(APP_DB_NAME)
    await db.update_endpoint("/chat/response")
    role = current_user.get("role") or "user"
    query = query.strip()
    ai_response = await respond(
        chatbot,
        query,
        user_id=current_user.get("email"),
    )
    return {"response": ai_response, "role": role}


# Dedicated coaching endpoint — always uses "team" role for tactical objection handling
_coach_bots = {}


@router.post("/coach")
async def coach_response(query: str, request: Request, current_user: dict = Depends(get_current_user)):
    """Sales Coach endpoint — forces 'team' role for tactical coaching responses."""
    db = Database(APP_DB_NAME)
    await db.update_endpoint("/chat/coach")
    key = _chatbot_key(request, current_user, role="team")
    if key not in _coach_bots:
        _coach_bots[key] = ChatBot(role="team")
    bot = _coach_bots[key]
    query = query.strip()
    ai_response = await respond(
        bot,
        query,
        user_id=current_user.get("email"),
    )
    return {"response": ai_response, "role": "team"}


@router.get("/close_session")
async def close_session(request: Request, current_user: dict = Depends(get_current_user)):
    role = current_user.get("role") or "user"
    key = _chatbot_key(request, current_user, role=role)
    current_chatbot = chatbots.pop(key, None)
    if current_chatbot is not None:
        current_chatbot.append_session(
            {
                "event": "close_session",
                "session_id": request.session.get("session_id"),
                "user_id": current_user.get("email") or current_user.get("username"),
                "role": role,
                "created_at": datetime.utcnow(),
            },
            user_id=current_user.get("email"),
            session_id=request.session.get("session_id"),
        )

    return {"message": "Session closed"}
