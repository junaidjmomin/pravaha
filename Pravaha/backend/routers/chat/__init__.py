import uuid
from fastapi import Depends, Request, APIRouter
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

def get_chatbot(request: Request, current_user: dict = None):
    session_id = request.session.get("session_id")
    if not session_id:
        session_id = str(uuid.uuid4())
        request.session["session_id"] = session_id
    role = "user"  # Default role
    if current_user:
        role = current_user.get("role") or get_role_from_request(request)
    owner = "anonymous"  # Default owner
    if current_user:
        owner = current_user.get("email") or current_user.get("username") or "unknown"
    key = f"{session_id}:{owner}:{role}"
    if key not in chatbots:
        chatbots[key] = ChatBot(role=role)
    return chatbots[key]

@router.get("/")
async def check():
    return {"message": "Hello World"}

@router.post("/response")
async def response(query: str, request: Request, chatbot=Depends(get_chatbot)):
    db = Database("pravaha_app")
    await db.update_endpoint("/chat/response")
    role = "user"  # Default role
    query = query.strip()
    
    # Call respond WITHOUT user_id
    ai_response = await respond(chatbot, query)
    print(f"Backend returning: {ai_response[:100]}...")
    
    # For testing, return a simple response
    if not ai_response or ai_response.strip() == "":
        ai_response = f"I received your message: '{query}'. This is a test response."
    
    return {"response": ai_response, "role": role}

@router.get("/close_session")
async def close_session(request: Request, current_user: dict = Depends(get_current_user)):
    current_chatbot = get_chatbot(request, current_user)
    session_id = request.session.get("session_id")
    role = current_user.get("role") or get_role_from_request(request)
    owner = current_user.get("email") or current_user.get("username") or "unknown"
    key = f"{session_id}:{owner}:{role}"
    
    if key in chatbots:
        del chatbots[key]

    if current_chatbot is not None:
        await current_chatbot.append_session(session_id)

    return {"message": "Session closed"}