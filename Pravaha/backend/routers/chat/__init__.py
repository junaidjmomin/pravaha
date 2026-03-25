import uuid

from fastapi import Depends, Request
from fastapi.routing import APIRouter
from utils.chatbot import ChatBot
from utils.database import Database
from utils.auth import ACCESS_TOKEN_COOKIE_NAME, SECRET_KEY, ALGORITHM, get_current_user
from jose import jwt, JWTError

from .response import respond

router = APIRouter(
    prefix="/chat",
    tags=["chat"],
    responses={404: {"description": "Not found"}},
)

chatbots = {}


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


def get_chatbot(request: Request):
    session_id = request.session.get("session_id")
    if not session_id:
        session_id = str(uuid.uuid4())
        request.session["session_id"] = session_id
    role = get_role_from_request(request)
    # Key by session + role so role switches get a fresh bot
    key = f"{session_id}:{role}"
    if key not in chatbots:
        chatbots[key] = ChatBot(role=role)
    return chatbots[key]


@router.get("/")
async def check():
    return {"message": "Hello World"}


@router.post("/response")
async def response(query: str, request: Request, _: dict = Depends(get_current_user), chatbot=Depends(get_chatbot)):
    db = Database("pravaha_app")
    await db.update_endpoint("/chat/response")
    role = get_role_from_request(request)
    query = query.strip()
    ai_response = await respond(chatbot, query)
    return {"response": ai_response, "role": role}


@router.get("/close_session")
async def close_session(request: Request):

    current_chatbot = get_chatbot(request)
    # Remove the ChatBot for the current session
    session_id = request.session.get("session_id")
    role = get_role_from_request(request)
    key = f"{session_id}:{role}"
    if key in chatbots:
        del chatbots[key]

    if current_chatbot is not None:
        await current_chatbot.append_session(session_id)

    return {"message": "Session closed"}
