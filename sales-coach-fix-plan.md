# Sales Coach — Error Analysis & Implementation Plan

## Current Status (2026-03-26)

**Backend: FULLY WORKING** — confirmed via direct curl tests with Bearer token
**Frontend: BROKEN** — all API calls fail because the browser never sends auth credentials

---

## Root Cause Analysis

### Error: "Failed to get coach response"

**What happens:**
1. User clicks an objection template or types a question
2. Frontend sends `POST /chat/response?query=...` via axios
3. Backend returns **401 Unauthorized** (no credentials received)
4. Frontend catches the error and shows the toast

**Why credentials are missing — the SameSite cookie problem:**

| Layer | Detail |
|-------|--------|
| Login (`POST /token`) | Backend sets `accessToken` as httpOnly cookie with `SameSite=lax` |
| Frontend origin | `http://localhost:3000` (Next.js dev server) |
| Backend origin | `http://localhost:8000` (FastAPI/uvicorn) |
| Cookie behavior | `SameSite=lax` blocks cookies on **cross-origin subresource POST** requests (axios/fetch from JS) |
| Result | Every `POST` to `:8000` from `:3000` arrives with **no cookie** → 401 |

> **Note:** `SameSite=lax` only sends cookies for **top-level navigations** (clicking a link, submitting a form that navigates). JavaScript-initiated `fetch()` or `axios.post()` to a different origin do NOT include `lax` cookies.

### Why `getAuthHeaders()` didn't help before

```ts
// OLD — returns no auth token
export const getAuthHeaders = () => ({
  Accept: "application/json",
});
```

The function name is misleading — it never included any auth. The entire system relied on the httpOnly cookie, which doesn't work cross-origin with `SameSite=lax` for POST requests.

---

## Fix Already Applied (needs re-login to activate)

### Fix 1: Store JWT in localStorage on login

**File:** `Pravaha/frontend/src/lib/auth-client.ts`
```ts
export const AUTH_TOKEN_KEY = "accessToken";

export const setAuthSession = (role, token?, expiresInSeconds) => {
  localStorage.setItem(AUTH_ROLE_KEY, role);
  if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);  // NEW
  ...
};

// In signInWithCredentials:
setAuthSession(role, data.access_token);  // passes token now
```

### Fix 2: Send Bearer header on every API call

**File:** `Pravaha/frontend/src/lib/api.ts`
```ts
import { AUTH_TOKEN_KEY } from "@/lib/auth-client";

export const getAuthHeaders = () => {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};
```

### Why this works
The backend already accepts **both** cookie and Bearer header (see `utils/auth.py` lines 74-85):
```python
def get_auth_token(request, token = Depends(oauth2_scheme)):
    if token: return token           # Bearer header (priority)
    cookie = request.cookies.get("accessToken")
    if cookie: return cookie         # Fallback to cookie
    raise 401
```

### CRITICAL: User must re-login
The token is only saved to localStorage during `signInWithCredentials()`. If the user logged in **before** this fix was deployed, localStorage has no token. They must:
1. Go to `/sign-in`
2. Log in with `admin` / `admin`
3. The new code saves `access_token` to localStorage
4. All subsequent API calls include `Authorization: Bearer <token>`

---

## Remaining Issues & Implementation Plan

### Issue 1: Chat role is hardcoded to "admin" for admin users

**Problem:** The Sales Coach chatbot page at `/salesteam_chatbot` uses the generic `/chat/response` endpoint. The chatbot's `role` is derived from the logged-in user's role. An admin user gets the `admin` system prompt (analytics/pipeline focus), NOT the `team` prompt (objection handling/coaching focus).

**Current behavior:**
- Admin user asks "How do I handle pricing objections?"
- Gets pipeline health analysis instead of tactical objection scripts

**Fix:** The Sales Coach page should force `role=team` regardless of user role.

**Implementation:**
1. Add optional `role` query param to `POST /chat/response`:
   ```python
   @router.post("/response")
   async def response(query: str, request: Request, role_override: str | None = None, ...):
       # Allow role_override only if admin
       if role_override and current_user.get("role") == "admin":
           chatbot = ChatBot(role=role_override)
       ...
   ```
2. OR simpler: create a dedicated `/chat/coach` endpoint that always uses `role=team`
3. Frontend: `salesteam_chatbot/page.tsx` should call the coaching-specific endpoint

**Effort:** Small (30 min)

---

### Issue 2: No error details shown to user

**Problem:** The catch block shows generic toast. User can't tell if it's auth, network, or server error.

**Fix already partially applied** — 401/403 now shows "Not signed in". But 500 errors (Groq rate limit, Pinecone timeout) still show generic message.

**Implementation:**
```tsx
catch (err: any) {
  const status = err?.response?.status;
  const detail = err?.response?.data?.detail;
  if (status === 401 || status === 403) {
    toast.error("Not signed in — please log in first");
  } else if (detail) {
    toast.error(`Coach error: ${detail}`);
  } else if (!err?.response) {
    toast.error("Network error — is the backend running?");
  } else {
    toast.error("Failed to get coach response");
  }
}
```

**Effort:** Tiny (10 min)

---

### Issue 3: Chatbot memory leaks in `chatbots` dict

**Problem:** `routers/chat/__init__.py` line 19: `chatbots = {}` — grows indefinitely. Every new session creates a new `ChatBot` instance with its own `ConversationBufferMemory`. Never cleaned up unless `/chat/close_session` is explicitly called.

**Fix:** Add TTL-based cleanup or use a bounded LRU cache:
```python
from functools import lru_cache
# OR use a dict with timestamps and periodic cleanup
```

**Effort:** Medium (1 hr)

---

### Issue 4: Ingestion not triggered from Sales Coach page

**Problem:** The Sales Coach page assumes documents are already ingested into Pinecone. If the user uploads PDFs via `/dashboard/pdf` but forgets to click ingest, the chatbot returns empty context and gives generic answers.

**Fix:** Add a status indicator on the Sales Coach page showing ingestion state, or auto-ingest on first chat if no vectors exist.

**Effort:** Medium (1-2 hrs)

---

### Issue 5: The `salesteam_chatbot` page layout conflicts with AppShell

**Problem:** The page sets `height: 100vh` but renders inside AppShell which already has a full-screen flex layout with header + sidebar. This causes the chatbot to overflow and the "Sales Coach Ready" empty state may not render visibly.

**Fix:** Remove `height: 100vh` and use `height: 100%` or `flex: 1` to fill the AppShell content area:
```tsx
<div style={{ display: "flex", height: "calc(100vh - 70px)", ... }}>
```
Or better: use AppShell's content area dimensions.

**Effort:** Small (20 min)

---

### Issue 6: No Twilio key configured for Agent Calls

**Problem:** The "Network Error" on `/dashboard/voice` is because VAPI/Twilio is not configured. This is a separate feature from Sales Coach.

**Required:**
- A Twilio account with a phone number
- VAPI account and API key
- Configure in `.env`: `VAPI_API_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`

**For Pravaha, you need:**
- **Twilio API Key type: Standard** (not Main, not Restricted)
- A Standard key gives SID + Secret for VAPI integration
- Also need a Twilio phone number with Voice capability

**Effort:** External setup (30 min)

---

## Priority Order

| # | Fix | Impact | Effort | Status |
|---|-----|--------|--------|--------|
| 1 | Re-login to activate Bearer token fix | Unblocks everything | 1 min | **Code done — needs user action** |
| 2 | Better error messages in catch block | Debuggability | 10 min | TODO |
| 3 | Force `role=team` for Sales Coach | Correct coaching responses | 30 min | TODO |
| 4 | Fix page height/layout in AppShell | Visual fix | 20 min | TODO |
| 5 | Ingestion status indicator | UX improvement | 1-2 hrs | TODO |
| 6 | Chatbot memory cleanup | Stability | 1 hr | TODO |
| 7 | Twilio/VAPI setup for Agent Calls | Separate feature | 30 min | External |

---

## Verification Steps

After re-login:
1. Open browser DevTools → Application → Local Storage → `localhost:3000`
2. Confirm `accessToken` key exists with a JWT value
3. Go to Sales Coach → click "Too Expensive" template
4. In DevTools Network tab, confirm the POST to `/chat/response` includes `Authorization: Bearer eyJ...` header
5. Confirm 200 response with coaching advice

If still failing:
- Check DevTools Console for errors
- Check DevTools Network tab for the actual HTTP status code
- Check backend terminal for python trace-back
