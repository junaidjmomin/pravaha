# Pravaha — Implementation Plan v2 (Codex-Ready...)

> **Generated**: 2026-03-24
> **Last Updated**: 2026-03-26
> **Purpose**: Historical audit snapshot retained for reference — the live status is now tracked in `IMPLEMENTATION_PLAN.md`.
> **Original plan**: `IMPLEMENTATION_PLAN.md` (154 checklist items across 8 phases)

> **Status note**: This file is not authoritative anymore. Several areas remain partial or incomplete in the live codebase.

## Historical Audit Snapshot (2026-03-24)

| Block | Task | Status | Summary |
|-------|------|--------|---------|
| Block 1 | Task 1.1 | ✅ DONE | Added 10 database methods (CRM tokens, sync logging, onboarding, user management) |
| Block 1 | Task 1.2 | ✅ DONE | Migrated auth from in-memory to MongoDB, created migration script |
| Block 2 | Task 2.1 | ✅ DONE | Replaced hardcoded analytics with real MongoDB queries |
| Block 3 | Task 3.1 | ✅ DONE | Implemented 5 real automation runners (summarize, draft, CRM note, reminder, brief) |
| Block 4 | Task 4.1 | ✅ DONE | WebSocket coaching panel in voice-call.tsx; connects on call start, shows live tips |
| Block 5 | Task 5.1 | ✅ DONE | Onboarding step 2 now uploads PDFs to /admin/upload_pdf and selects them |
| Block 6 | Task 6.1 | ✅ DONE | GET /admin/search endpoint with Pinecone + MongoDB text search |
| Block 6 | Task 6.2 | ✅ DONE | AppShell Ctrl+K shows backend results below nav items |
| Block 7 | Task 7.1 | ✅ DONE (pre-existing) | JWT secret uses os.getenv("SECRET_KEY") |
| Block 7 | Task 7.2 | ✅ DONE (pre-existing) | Session secret uses os.getenv("SESSION_SECRET") |
| Block 7 | Task 7.3 | ✅ DONE | VAPI webhook verifies hmac sha256 signature when VAPI_WEBHOOK_SECRET is set |
| Block 7 | Task 7.4 | ✅ DONE | Both dangerouslySetInnerHTML usages now use DOMPurify.sanitize() |
| Block 8 | Task 8.1 | ✅ DONE | Mobile bottom bar (5 items) in Sidebar.tsx; desktop sidebar hidden on <md |
| Block 8 | Task 8.2 | ✅ DONE (pre-existing) | Dashboard grid already uses col-span-12 with lg breakpoints |
| Block 8 | Task 8.3 | ✅ DONE | Chat input has pb-16 on mobile; side panel is fixed overlay on small screens |
| Block 8 | Task 8.4 | ✅ DONE | Voice page has pb-20 on mobile; coaching panel stacks naturally |

---

## Audit Summary: What's Already Done

The codebase is ~75% complete. Here's what's **fully working** and should NOT be touched unless a task below says otherwise:

### Backend — DONE
| File | Status |
|------|--------|
| `backend/main.py` | Auth routes, WebSocket `/ws/coaching/{call_id}`, VAPI webhook — all working |
| `routers/admin/__init__.py` | All core admin endpoints (upload, ingest, generate, docs, call, onboarding) — working |
| `routers/admin/upload.py` | PDF upload + doc management — working |
| `routers/admin/ingest.py` | Pinecone ingestion trigger — working |
| `routers/admin/generate_proposal.py` | Proposal generation with call insights injection — working |
| `routers/admin/proposals.py` | Full CRUD, revisions, engagement, follow-ups, stale detection — working |
| `routers/admin/sendbulk.py` | Bulk email with template personalization — working |
| `routers/admin/call.py` | VAPI call initiation, status, summary — working |
| `routers/admin/crm.py` | HubSpot OAuth, sync endpoints, and auto-sync hooks — working |
| `routers/admin/intelligence.py` | Email insights, next-best-action, daily brief — working |
| `routers/admin/automations.py` | CRUD + toggle + run history — working (but execution is stubbed, see Task 3.1) |
| `routers/chat/__init__.py` | Session management, chat response, close session — working |
| `routers/chat/response.py` | Authenticated chatbot response with Pinecone context — working |
| `routers/chat/buyer_chat.py` | Public buyer chat, proposal view tracking — working |
| `utils/chatbot.py` | Role-based prompts (USER/TEAM/ADMIN), email insights context, ConversationBufferMemory — working |
| `utils/vectorbase.py` | PDF ingestion, Cohere embeddings, Pinecone upsert/query — working |
| `utils/call.py` | VAPI integration, objection detection, CRM note builder — working |
| `utils/coaching.py` | Real-time utterance analysis via Groq — working |
| `utils/bulkEmailSend.py` | SMTP bulk email with TLS — working |
| `utils/hubspot.py` | OAuth, upsert contact, create deal, log activity, and best-effort auto-sync helpers — working |
| `utils/markdown_to_html.py` | Markdown-to-HTML conversion — working |

### Frontend — DONE
| Page/Component | Status |
|------|--------|
| Landing page (`/`) | Complete — hero, features, CTA, footer |
| Pricing page (`/pricing`) | Complete — 3 tiers, FAQ, comparison |
| Auth pages (`/sign-in`, `/sign-up`) | Complete — login/register with JWT, role routing |
| Redirect pages (`/login`, `/signup`) | Complete — redirect to sign-in/sign-up |
| Dashboard (`/dashboard`) | Complete — analytics, intelligence panels, proposal generation |
| PDF management (`/dashboard/pdf`) | Complete — Kanban board, upload, ingest, preview |
| Proposals (`/dashboard/proposals`) | Complete — list, engagement, revisions, regenerate sections |
| Email (`/dashboard/email`) | Complete — recipient input, template, preview, send |
| Voice (`/dashboard/voice`) | Complete — call initiation, status polling, summary display |
| Settings (`/dashboard/settings`) | Complete — HubSpot connection, sync log, automations |
| Chat (`/chat`) | Complete — 3-role UI, TTS toggle, objection templates |
| Sales team chatbot (`/salesteam_chatbot`) | Complete — team-role chat with coaching sidebar |
| Onboarding (`/onboarding`) | Complete — 5-step wizard (Step 2 upload is staging-only, see Task 5.1) |
| Proposal viewer (`/proposal/[id]`) | Complete — public HTML view, lead capture, buyer chat widget |
| Sidebar | Complete — 8 nav items, active state, collapse toggle |
| Intelligence components | Complete — daily brief + next-best-action panels |
| `lib/api.ts`, `lib/auth-client.ts` | Complete — Axios wrapper, auth helpers |

---

## Historical Snapshot: Not All Blocks Are Complete

**This is a historical snapshot. The live codebase still has partial work remaining in several areas.**

---

## ✅ Block 1 — Fix Runtime Crashes (CRITICAL) — COMPLETED

These are methods that existing code **already calls** but that don't exist in `database.py`. Every CRM endpoint and onboarding endpoint will throw `AttributeError` at runtime until these are added.

**STATUS: COMPLETED** — All 10 database methods added, auth migrated to MongoDB.

### Task 1.1: Add Missing Database Methods

**File**: `Pravaha/backend/utils/database.py`

The `Database` class already uses `self.db` (a PyMongo database handle) and has 45+ working methods. Add these 8 methods following the exact same patterns used by existing methods in the file.

#### 1.1.1 — CRM Token Management

These are called by `routers/admin/crm.py` and `utils/hubspot.py`. The existing CRM router code passes these exact parameter names.

```python
def save_crm_tokens(self, user_id: str, provider: str, access_token: str,
                    refresh_token: str, expires_at: datetime, portal_id: str) -> None:
    """
    Called by: routers/admin/crm.py line ~47 (OAuth callback handler)
    Collection: 'integrations'
    Behavior: Upsert document keyed on (user_id, provider).
    Document shape:
    {
        "user_id": user_id,
        "provider": provider,          # always "hubspot" for now
        "access_token": access_token,
        "refresh_token": refresh_token,
        "expires_at": expires_at,       # datetime when access_token expires
        "portal_id": portal_id,         # HubSpot portal ID string
        "connected_at": datetime.utcnow()
    }
    Use update_one with upsert=True, filter on {"user_id": user_id, "provider": provider}.
    """

def get_crm_tokens(self, user_id: str, provider: str = "hubspot") -> dict | None:
    """
    Called by: routers/admin/crm.py lines ~67, ~98; utils/hubspot.py (token refresh)
    Collection: 'integrations'
    Behavior: find_one({"user_id": user_id, "provider": provider})
    Return the document dict or None if not found.
    """

def delete_crm_tokens(self, user_id: str, provider: str = "hubspot") -> None:
    """
    Called by: routers/admin/crm.py line ~59 (disconnect handler)
    Collection: 'integrations'
    Behavior: delete_one({"user_id": user_id, "provider": provider})
    """
```

#### 1.1.2 — Sync Event Logging

These are called by `utils/hubspot.py` (lines ~308, ~312, ~340, ~344) and `routers/admin/crm.py` (sync_log endpoint).

```python
def log_sync_event(self, event: str, provider: str, entity_id: str,
                   status: str, data: dict = None, error: str = None) -> None:
    """
    Called by: utils/hubspot.py after every HubSpot API call
    Collection: 'sync_log'
    Behavior: insert_one with:
    {
        "event": event,             # e.g. "contact_created", "deal_created", "call_logged"
        "provider": provider,       # "hubspot"
        "entity_id": entity_id,     # HubSpot entity ID or local ID
        "status": status,           # "success" or "failed"
        "data": data or {},         # payload sent
        "error": error,             # error message if failed, else None
        "created_at": datetime.utcnow()
    }
    """

def get_sync_log(self, limit: int = 20) -> list:
    """
    Called by: routers/admin/crm.py (GET /admin/crm/sync_log)
    Collection: 'sync_log'
    Behavior: find().sort("created_at", -1).limit(limit)
    Return list of dicts. Convert ObjectId to str for each doc.
    """
```

#### 1.1.3 — Onboarding State

These are called by `routers/admin/__init__.py` (lines ~142, ~144, ~151).

```python
def get_onboarding(self, user_id: str) -> dict | None:
    """
    Called by: routers/admin/__init__.py (GET /admin/onboarding)
    Collection: 'onboarding'
    Behavior: find_one({"user_id": user_id})
    Return the document dict or None.
    """

def upsert_onboarding(self, user_id: str, data: dict) -> None:
    """
    Called by: routers/admin/__init__.py (POST /admin/onboarding/step)
    Collection: 'onboarding'
    Behavior: update_one({"user_id": user_id}, {"$set": data}, upsert=True)
    The `data` dict contains fields like company_name, industry, etc.
    """

def complete_onboarding_step(self, user_id: str, step: str) -> None:
    """
    Called by: routers/admin/__init__.py (POST /admin/onboarding/step)
    Collection: 'onboarding'
    Behavior: update_one(
        {"user_id": user_id},
        {
            "$addToSet": {"completed_steps": step},
            "$set": {"current_step": step, "updated_at": datetime.utcnow()}
        },
        upsert=True
    )
    """
```

**Verification**: After adding all 8 methods, grep the codebase for each method name and confirm every call site has matching parameter names. The existing callers already pass the exact parameters listed above.

---

### Task 1.2: Fix Auth — Replace In-Memory Mock Users with MongoDB

**File**: `Pravaha/backend/utils/auth.py`

**Current problem**: The file has a hardcoded `fake_users_db` dict with 3 test users (`user`, `admin`, `team`). The `/register` endpoint in `main.py` adds to this in-memory dict, so registered users vanish on server restart. The `/token` endpoint authenticates against this dict.

**Required changes**:

1. Import the Database singleton at the top of `auth.py`:
```python
from utils.database import db   # same import pattern used everywhere else
```

2. Add two new methods to `Database` class in `utils/database.py`:
```python
def get_user_by_username(self, username: str) -> dict | None:
    """
    Collection: 'users'
    Behavior: find_one({"username": username})
    Return the user document or None.
    Expected document shape:
    {
        "username": "john",
        "email": "john@example.com",
        "hashed_password": "$2b$12$...",
        "role": "user",           # "user" | "team" | "admin"
        "created_at": datetime
    }
    """

def create_user(self, username: str, email: str, hashed_password: str,
                role: str = "user") -> None:
    """
    Collection: 'users'
    Behavior: insert_one({
        "username": username,
        "email": email,
        "hashed_password": hashed_password,
        "role": role,
        "created_at": datetime.utcnow()
    })
    Raise ValueError if username already exists (check with get_user_by_username first).
    """
```

3. In `auth.py`, replace every reference to `fake_users_db[username]` with `db.get_user_by_username(username)`. The dict lookup currently returns `{"username": ..., "hashed_password": ..., "role": ...}` — the MongoDB document will have the same fields.

4. In `main.py`, update the `/register` endpoint to call `db.create_user(username, email, hashed_password, role)` instead of appending to the in-memory dict.

5. **Migration**: After deploying, seed the 3 original test users into MongoDB `users` collection so existing logins don't break. Add a one-time script or just document the seed commands:
```python
# Run once in Python shell:
from utils.database import db
from passlib.context import CryptContext
pwd = CryptContext(schemes=["bcrypt"])
db.db["users"].insert_many([
    {"username": "user", "email": "user@test.com", "hashed_password": pwd.hash("user"), "role": "user"},
    {"username": "admin", "email": "admin@test.com", "hashed_password": pwd.hash("admin"), "role": "admin"},
    {"username": "team", "email": "team@test.com", "hashed_password": pwd.hash("team"), "role": "team"},
])
```

---

## ✅ Block 2 — Fix Analytics (Returns Fake Data) — COMPLETED

**STATUS: COMPLETED** — Analytics now compute real metrics from MongoDB.

### Task 2.1: Replace Hardcoded Analytics with Real Computed Data ✅

**File**: `Pravaha/backend/utils/analytics.py`

**Current problem**: The entire file is a single dict `analytics_summary` with 100+ lines of hardcoded numbers. Every dashboard widget shows the same fake data regardless of actual system activity.

**Required changes**:

Replace the static dict with a function that queries MongoDB and computes real metrics.

```python
# Pravaha/backend/utils/analytics.py

from datetime import datetime, timedelta
from utils.database import db


def get_analytics_summary() -> dict:
    """
    Computes real analytics from MongoDB collections.
    Called by: routers/admin/__init__.py (GET /admin/analytics)

    Returns dict with these keys (matching what the frontend dashboard expects):
    {
        "averagePos": {
            "title": "Average Position",
            "count": <int>,           # total proposals generated
            "growthRate": <float>,     # % change vs previous 30 days
            "data": [<int>, ...]       # last 7 days proposal counts
        },
        "analytics": {
            "title": "Total Interactions",
            "count": <int>,           # chat messages + email sends + calls
            "growthRate": <float>,
            "data": [<int>, ...]       # last 7 days
        },
        "visitors": {
            "title": "Proposal Views",
            "count": <int>,           # total proposal views
            "growthRate": <float>,
            "data": [<int>, ...]       # last 7 days
        },
        "activeleads": {
            "title": "Active Leads",
            "count": <int>,           # unique buyer emails across all proposals
            "growthRate": <float>,
            "data": [<int>, ...]
        },
        "recentLeads": [              # last 5 buyer sessions
            {"name": str, "email": str, "source": str, "date": str}
        ],
        "topQueries": [               # top 5 most-asked buyer questions
            {"query": str, "count": int}
        ],
        "dealStatus": {               # proposals by status
            "active": <int>,
            "archived": <int>,
            "stale": <int>
        },
        "sessionBrowser": {           # channel distribution
            "chat": <int>,
            "email": <int>,
            "voice": <int>,
            "proposals": <int>
        }
    }
    """
    now = datetime.utcnow()
    thirty_days_ago = now - timedelta(days=30)
    sixty_days_ago = now - timedelta(days=60)
    seven_days_ago = now - timedelta(days=7)

    proposals = db.db["proposals"]
    chats = db.db["chats"]
    email_campaigns = db.db["email_campaigns"]
    calls = db.db["calls"]

    # --- Proposal counts ---
    total_proposals = proposals.count_documents({})
    recent_proposals = proposals.count_documents({"created_at": {"$gte": thirty_days_ago}})
    prev_proposals = proposals.count_documents({
        "created_at": {"$gte": sixty_days_ago, "$lt": thirty_days_ago}
    })
    proposal_growth = _growth_rate(recent_proposals, prev_proposals)

    # 7-day series for proposals
    proposal_series = _daily_series(proposals, "created_at", seven_days_ago, now)

    # --- Interaction counts (chats + emails + calls) ---
    total_chats = chats.count_documents({})
    total_emails = email_campaigns.count_documents({})
    total_calls = calls.count_documents({})
    total_interactions = total_chats + total_emails + total_calls

    # --- Proposal views ---
    pipeline = [{"$group": {"_id": None, "total": {"$sum": "$views"}}}]
    views_result = list(proposals.aggregate(pipeline))
    total_views = views_result[0]["total"] if views_result else 0

    # --- Active leads (unique buyer emails) ---
    buyer_pipeline = [
        {"$unwind": "$buyer_sessions"},
        {"$group": {"_id": "$buyer_sessions.buyer_email"}},
        {"$count": "total"}
    ]
    leads_result = list(proposals.aggregate(buyer_pipeline))
    total_leads = leads_result[0]["total"] if leads_result else 0

    # --- Recent leads ---
    recent_leads_pipeline = [
        {"$unwind": "$buyer_sessions"},
        {"$sort": {"buyer_sessions.started_at": -1}},
        {"$limit": 5},
        {"$project": {
            "name": "$buyer_sessions.buyer_name",
            "email": "$buyer_sessions.buyer_email",
            "source": "proposal",
            "date": "$buyer_sessions.started_at"
        }}
    ]
    recent_leads = []
    for doc in proposals.aggregate(recent_leads_pipeline):
        recent_leads.append({
            "name": doc.get("name", "Unknown"),
            "email": doc.get("email", ""),
            "source": doc.get("source", "proposal"),
            "date": str(doc.get("date", ""))
        })

    # --- Top queries (most-asked buyer questions) ---
    top_queries = _get_top_buyer_questions(proposals, limit=5)

    # --- Deal status ---
    active = proposals.count_documents({"status": "active"})
    archived = proposals.count_documents({"status": "archived"})
    stale_cutoff = now - timedelta(hours=48)
    stale = proposals.count_documents({
        "status": "active",
        "created_at": {"$lt": stale_cutoff},
        "views": {"$lt": 2}
    })

    return {
        "averagePos": {
            "title": "Proposals Generated",
            "count": total_proposals,
            "growthRate": proposal_growth,
            "data": proposal_series
        },
        "analytics": {
            "title": "Total Interactions",
            "count": total_interactions,
            "growthRate": 0,
            "data": []
        },
        "visitors": {
            "title": "Proposal Views",
            "count": total_views,
            "growthRate": 0,
            "data": []
        },
        "activeleads": {
            "title": "Active Leads",
            "count": total_leads,
            "growthRate": 0,
            "data": []
        },
        "recentLeads": recent_leads,
        "topQueries": top_queries,
        "dealStatus": {
            "active": active,
            "archived": archived,
            "stale": stale
        },
        "sessionBrowser": {
            "chat": total_chats,
            "email": total_emails,
            "voice": total_calls,
            "proposals": total_proposals
        }
    }


def _growth_rate(current: int, previous: int) -> float:
    if previous == 0:
        return 100.0 if current > 0 else 0.0
    return round(((current - previous) / previous) * 100, 1)


def _daily_series(collection, date_field: str, start: datetime, end: datetime) -> list:
    """Return list of 7 ints — document count per day."""
    pipeline = [
        {"$match": {date_field: {"$gte": start, "$lte": end}}},
        {"$group": {
            "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": f"${date_field}"}},
            "count": {"$sum": 1}
        }},
        {"$sort": {"_id": 1}}
    ]
    results = {doc["_id"]: doc["count"] for doc in collection.aggregate(pipeline)}
    series = []
    for i in range(7):
        day = (start + timedelta(days=i)).strftime("%Y-%m-%d")
        series.append(results.get(day, 0))
    return series


def _get_top_buyer_questions(proposals_col, limit: int = 5) -> list:
    """Aggregate buyer messages across all proposals, count frequency of topics."""
    pipeline = [
        {"$unwind": "$buyer_sessions"},
        {"$unwind": "$buyer_sessions.messages"},
        {"$match": {"buyer_sessions.messages.role": "user"}},
        {"$group": {
            "_id": "$buyer_sessions.messages.content",
            "count": {"$sum": 1}
        }},
        {"$sort": {"count": -1}},
        {"$limit": limit}
    ]
    return [
        {"query": doc["_id"], "count": doc["count"]}
        for doc in proposals_col.aggregate(pipeline)
    ]
```

**Then update the caller** in `routers/admin/__init__.py`:

Find the line that imports or references `analytics_summary` from `utils.analytics` and change it to call `get_analytics_summary()` instead. The current code does:
```python
from utils.analytics import analytics_summary
# ...
return analytics_summary
```

Change to:
```python
from utils.analytics import get_analytics_summary
# ...
return get_analytics_summary()
```

---

## ✅ Block 3 — Complete Automation Execution Logic — COMPLETED

**STATUS: COMPLETED** — 5 automation runners fully implemented with real logic.

### Task 3.1: Implement Real Automation Runners ✅

**File**: `Pravaha/backend/utils/automations.py`

**Current problem**: The `run_automation()` function has a type-switch that returns stub strings like `"stub proposal"` for most automation types instead of performing real work.

**Required changes** — replace each stub case with real logic:

```python
# Inside run_automation(), for each automation type:

# Type: "summarize_transcript"
# Current: returns first sentence of transcript
# Fix: Call Groq LLM to generate a proper structured summary
async def _run_summarize_transcript(automation: dict) -> dict:
    """
    1. Get call_id from automation["config"]["call_id"] or get most recent call
    2. Fetch call from db.get_call_by_id(call_id)
    3. If no transcript, return {"error": "No transcript available"}
    4. Send transcript to Groq with prompt:
       "Summarize this sales call transcript. Include: key topics discussed,
        objections raised, next steps agreed, and overall sentiment."
    5. Return {"summary": llm_response, "call_id": call_id}
    """

# Type: "draft_proposal"
# Current: returns "stub proposal"
# Fix: Reuse the existing generate_proposal logic
async def _run_draft_proposal(automation: dict) -> dict:
    """
    1. Call the same logic as routers/admin/generate_proposal.py's generate_proposal()
    2. This means: summarize PDFs from input_documents/, inject call insights,
       run through LLMChain, save to MongoDB
    3. Return {"proposal_id": new_id, "status": "generated"}
    """

# Type: "prepare_crm_note"
# Current: returns "stub note"
# Fix: Use existing call.py's _build_objection_summary + hubspot.py's build_crm_note_body
async def _run_prepare_crm_note(automation: dict) -> dict:
    """
    1. Get call_id from config
    2. Fetch call summary from db.get_call_by_id(call_id)
    3. Call build_crm_note_body() from utils/hubspot.py
    4. Return {"crm_note": note_body, "call_id": call_id}
    """

# Type: "trigger_reminder"
# Current: returns reminder data without doing anything
# Fix: Actually send the reminder email
async def _run_trigger_reminder(automation: dict) -> dict:
    """
    1. Get stale proposals from db.get_stale_proposals()
    2. For each, compose a follow-up email using the template from proposals.py
    3. Send via BulkEmailSender
    4. Mark follow-up sent via db.mark_followup_sent()
    5. Return {"reminders_sent": count, "proposal_ids": [...]}
    """

# Type: "manager_daily_brief"
# Current: returns "stub brief"
# Fix: Reuse intelligence.py's daily_brief logic
async def _run_manager_daily_brief(automation: dict) -> dict:
    """
    1. Reuse the same aggregation logic from routers/admin/intelligence.py's
       daily_brief() endpoint
    2. Save the brief to db.save_daily_brief()
    3. Return the brief dict
    """
```

**Implementation note**: Import the necessary functions at the top of `utils/automations.py`. The existing codebase already has all the building blocks — the automation runners just need to wire them together.

---

## ✅ Block 4 — WebSocket Live Coaching on Frontend — COMPLETED

### Task 4.1: Add WebSocket Connection to Voice Page

**File**: `Pravaha/frontend/src/components/component/voice-call.tsx`

**Current state**: The voice page initiates calls via `POST /admin/call`, polls status via `GET /admin/call_status?call_id=`, and displays the summary after the call ends. But it does NOT connect to the WebSocket at `ws://localhost:8000/ws/coaching/{call_id}` to receive live coaching tips during the call.

**The backend WebSocket is already fully implemented** in `main.py`. The frontend just needs to connect to it.

**Required changes**:

1. Add state for coaching tips:
```typescript
interface CoachingTip {
  type: "objection" | "opportunity" | "question" | "signal" | "none";
  detected: string;
  suggested_response: string;
  relevant_document: string;
  urgency: "high" | "medium" | "low";
  timestamp: string;
}

const [coachingTips, setCoachingTips] = useState<CoachingTip[]>([]);
const [wsConnected, setWsConnected] = useState(false);
const wsRef = useRef<WebSocket | null>(null);
```

2. After a successful `POST /admin/call` response that returns `call_id`, open a WebSocket:
```typescript
const startCoaching = (callId: string) => {
  const wsUrl = `${API_BASE_URL.replace("http", "ws")}/ws/coaching/${callId}`;
  const ws = new WebSocket(wsUrl);

  ws.onopen = () => setWsConnected(true);

  ws.onmessage = (event) => {
    const tip: CoachingTip = JSON.parse(event.data);
    if (tip.type !== "none") {
      setCoachingTips(prev => [{ ...tip, timestamp: new Date().toISOString() }, ...prev]);
    }
  };

  ws.onclose = () => setWsConnected(false);
  ws.onerror = () => setWsConnected(false);

  wsRef.current = ws;
};
```

3. Close the WebSocket when call ends or component unmounts:
```typescript
useEffect(() => {
  return () => {
    wsRef.current?.close();
  };
}, []);
```

4. Add a coaching panel to the UI (right side of the call interface, only visible when a call is active):
```tsx
{callActive && (
  <div className="w-80 border-l border-gray-200 dark:border-gray-700 p-4 overflow-y-auto">
    <div className="flex items-center gap-2 mb-4">
      <h3 className="font-semibold">Live Coaching</h3>
      <span className={`w-2 h-2 rounded-full ${wsConnected ? "bg-green-500" : "bg-gray-400"}`} />
    </div>

    {coachingTips.length === 0 && (
      <p className="text-sm text-gray-500">Listening for coaching opportunities...</p>
    )}

    {coachingTips.map((tip, i) => (
      <div key={i} className={`mb-3 p-3 rounded-lg border-l-4 ${
        tip.type === "objection" ? "border-red-500 bg-red-50 dark:bg-red-950" :
        tip.type === "signal" ? "border-green-500 bg-green-50 dark:bg-green-950" :
        tip.type === "question" ? "border-blue-500 bg-blue-50 dark:bg-blue-950" :
        "border-yellow-500 bg-yellow-50 dark:bg-yellow-950"
      }`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase">{tip.type}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded ${
            tip.urgency === "high" ? "bg-red-200 text-red-800" :
            tip.urgency === "medium" ? "bg-yellow-200 text-yellow-800" :
            "bg-gray-200 text-gray-800"
          }`}>{tip.urgency}</span>
        </div>
        <p className="text-sm font-medium">{tip.detected}</p>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {tip.suggested_response}
        </p>
        {tip.relevant_document && (
          <p className="text-xs text-gray-500 mt-1">Ref: {tip.relevant_document}</p>
        )}
        <button
          onClick={() => navigator.clipboard.writeText(tip.suggested_response)}
          className="text-xs text-indigo-600 mt-1 hover:underline"
        >
          Copy tip
        </button>
      </div>
    ))}
  </div>
)}
```

5. Wire `startCoaching(callId)` into the existing call initiation flow — call it right after the `POST /admin/call` response returns a `call_id`.

6. Clear coaching tips when starting a new call: `setCoachingTips([])`.

---

## ✅ Block 5 — Fix Onboarding Step 2 (PDF Upload) — COMPLETED

### Task 5.1: Wire Onboarding Upload to Backend

**File**: `Pravaha/frontend/src/app/onboarding/page.tsx`

**Current problem**: Step 2 of the onboarding wizard accepts files via a file input but only stores filenames in local React state. It does NOT call `POST /admin/upload_pdf` to actually upload them to the backend.

**Required changes**:

In the Step 2 section, after the user selects files, add the actual upload logic:

```typescript
const uploadFiles = async (files: FileList) => {
  const token = localStorage.getItem("accessToken");
  const results = [];

  for (const file of Array.from(files)) {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE_URL}/admin/upload_pdf`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (res.ok) {
        results.push({ name: file.name, status: "uploaded" });
      } else {
        results.push({ name: file.name, status: "failed" });
      }
    } catch {
      results.push({ name: file.name, status: "failed" });
    }
  }

  // After uploading, select all uploaded docs for ingestion
  const uploadedNames = results.filter(r => r.status === "uploaded").map(r => r.name);
  if (uploadedNames.length > 0) {
    await fetch(`${API_BASE_URL}/admin/update_selected_docs`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ selected_docs: uploadedNames }),
    });
  }

  return results;
};
```

Call `uploadFiles()` in the file input's `onChange` handler (or on a "Upload" button click), replacing the current local-only state update.

---

## ✅ Block 6 — Global Search Backend Endpoint — COMPLETED

### Task 6.1: Add Semantic Search Endpoint

**File**: `Pravaha/backend/routers/admin/__init__.py` (add new endpoint)

**Current state**: The frontend `AppShell.tsx` has a Ctrl+K search overlay that searches a hardcoded `QUICK_NAV` array of page names. The backend has no search endpoint.

**Required changes**:

Add a new endpoint to the admin router:

```python
@router.get("/admin/search")
async def search(q: str, types: str = "docs,proposals,calls",
                 current_user=Depends(get_current_user)):
    """
    Semantic search across multiple entity types.

    Parameters:
    - q: search query string
    - types: comma-separated list of entity types to search

    Returns:
    {
        "results": [
            {
                "type": "document" | "proposal" | "call",
                "id": str,
                "title": str,
                "snippet": str,       # relevant text excerpt
                "score": float,       # relevance score 0-1
                "created_at": str
            }
        ]
    }
    """
    results = []
    type_list = [t.strip() for t in types.split(",")]

    # 1. Search documents via Pinecone (already indexed)
    if "docs" in type_list:
        from utils.vectorbase import query_index
        try:
            docs = query_index(q, top_k=5)
            for doc in docs:
                results.append({
                    "type": "document",
                    "id": doc.metadata.get("source", ""),
                    "title": doc.metadata.get("source", "Unknown Document"),
                    "snippet": doc.page_content[:200],
                    "score": doc.metadata.get("score", 0),
                    "created_at": ""
                })
        except Exception:
            pass

    # 2. Search proposals via MongoDB text search
    if "proposals" in type_list:
        proposal_results = db.db["proposals"].find(
            {"$text": {"$search": q}},
            {"score": {"$meta": "textScore"}}
        ).sort([("score", {"$meta": "textScore"})]).limit(5)

        for p in proposal_results:
            results.append({
                "type": "proposal",
                "id": str(p.get("proposal_id", p.get("_id", ""))),
                "title": p.get("title", "Untitled Proposal"),
                "snippet": p.get("html_content", "")[:200],
                "score": p.get("score", 0),
                "created_at": str(p.get("created_at", ""))
            })

    # 3. Search call summaries
    if "calls" in type_list:
        call_results = db.db["calls"].find(
            {"$text": {"$search": q}},
            {"score": {"$meta": "textScore"}}
        ).sort([("score", {"$meta": "textScore"})]).limit(5)

        for c in call_results:
            results.append({
                "type": "call",
                "id": str(c.get("call_id", c.get("_id", ""))),
                "title": f"Call {c.get('call_id', 'Unknown')}",
                "snippet": c.get("summary", c.get("transcript", ""))[:200],
                "score": c.get("score", 0),
                "created_at": str(c.get("created_at", ""))
            })

    # Sort all results by score descending
    results.sort(key=lambda r: r["score"], reverse=True)

    return {"results": results[:10]}
```

**MongoDB text index setup** — needs to run once:
```python
# Add to database.py __init__ or a migration script:
db.db["proposals"].create_index([("html_content", "text"), ("title", "text")])
db.db["calls"].create_index([("summary", "text"), ("transcript", "text")])
```

### Task 6.2: Update Frontend Search to Call Backend

**File**: `Pravaha/frontend/src/components/AppShell.tsx`

**Current state**: The Ctrl+K overlay searches a static `QUICK_NAV` array.

**Required changes**:

1. Keep the static nav results as-is (for instant page navigation).
2. Add a debounced API call to `/admin/search?q=...` when the user types a query longer than 2 characters.
3. Display backend results below the nav results in a separate "Search Results" section.
4. Each result should link to the appropriate page:
   - `document` → `/dashboard/pdf`
   - `proposal` → `/dashboard/proposals` (with proposal ID in query param or state)
   - `call` → `/dashboard/voice`

```typescript
// Add to the existing search handler:
const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

useEffect(() => {
  if (searchQuery.length < 3) {
    setSearchResults([]);
    return;
  }

  const timeout = setTimeout(async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(
        `${API_BASE_URL}/admin/search?q=${encodeURIComponent(searchQuery)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data.results);
      }
    } catch {}
  }, 300);

  return () => clearTimeout(timeout);
}, [searchQuery]);
```

---

## ✅ Block 7 — Security Fixes — COMPLETED

### Task 7.1: Move JWT Secret to Environment Variable

**File**: `Pravaha/backend/utils/auth.py`

**Current problem**: JWT signing uses a hardcoded `SECRET_KEY = "mysecretkey"`.

**Fix**: Change to:
```python
import os
SECRET_KEY = os.getenv("SECRET_KEY", "mysecretkey-dev-only")
```

The `.env` file already has a `SECRET_KEY` entry, so this will pick it up. The fallback ensures dev environments still work without explicit config.

### Task 7.2: Move Session Secret to Environment Variable

**File**: `Pravaha/backend/main.py`

Find the `SessionMiddleware` initialization and change the hardcoded secret to:
```python
import os
app.add_middleware(SessionMiddleware, secret_key=os.getenv("SESSION_SECRET", "session-dev-only"))
```

### Task 7.3: Add VAPI Webhook Signature Verification

**File**: `Pravaha/backend/main.py`

In the `POST /webhook/vapi` handler, add signature verification before processing:

```python
import hmac
import hashlib

@app.post("/webhook/vapi")
async def vapi_webhook(request: Request):
    body = await request.body()

    webhook_secret = os.getenv("VAPI_WEBHOOK_SECRET")
    if webhook_secret:
        signature = request.headers.get("x-vapi-signature", "")
        expected = hmac.new(
            webhook_secret.encode(),
            body,
            hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(signature, expected):
            raise HTTPException(status_code=401, detail="Invalid webhook signature")

    data = json.loads(body)
    # ... rest of existing handler
```

### Task 7.4: Ensure DOMPurify Usage on All dangerouslySetInnerHTML

**Files to check**: All frontend files that use `dangerouslySetInnerHTML`

The frontend already has DOMPurify installed. Grep for `dangerouslySetInnerHTML` and ensure every instance wraps the HTML with `DOMPurify.sanitize()`. The proposal viewer (`/proposal/[id]`) already does this correctly — verify other usages match.

Expected files to check:
- `src/app/dashboard/pdf/page.tsx` — HTML preview of proposals
- Any analytics components rendering HTML

Pattern to enforce:
```tsx
// BAD:
dangerouslySetInnerHTML={{ __html: htmlContent }}

// GOOD:
import DOMPurify from "dompurify";
dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(htmlContent) }}
```

---

## ✅ Block 8 — Mobile Responsiveness — COMPLETED

### Task 8.1: Responsive Sidebar

**File**: `Pravaha/frontend/src/components/Sidebar.tsx`

**Required changes**:
1. On screens < 768px, convert the left sidebar to a bottom tab bar with 5 main nav items (Dashboard, Chat, Proposals, Email, Voice).
2. Use a hamburger menu icon for remaining items (PDF, Settings, Salesteam Chatbot).
3. Use Tailwind responsive classes: `hidden md:flex` for desktop sidebar, `flex md:hidden` for mobile bottom bar.

```tsx
// Mobile bottom bar (add below the desktop sidebar JSX):
<nav className="fixed bottom-0 left-0 right-0 z-50 flex md:hidden items-center justify-around
                bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 py-2">
  {mobileNavItems.map(item => (
    <Link key={item.href} href={item.href}
          className={`flex flex-col items-center gap-0.5 text-xs
                      ${pathname === item.href ? "text-indigo-600" : "text-gray-500"}`}>
      {item.icon}
      <span>{item.label}</span>
    </Link>
  ))}
</nav>
```

### Task 8.2: Responsive Dashboard Grid

**File**: `Pravaha/frontend/src/app/dashboard/page.tsx`

**Required changes**:
1. Find the analytics grid container and change from fixed columns to responsive:
```tsx
// Change from:
className="grid grid-cols-4 gap-4"
// To:
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
```

2. Make intelligence panels stack on mobile:
```tsx
// Change side-by-side panels to:
className="grid grid-cols-1 lg:grid-cols-2 gap-4"
```

### Task 8.3: Responsive Chat Page

**File**: `Pravaha/frontend/src/app/chat/page.tsx`

**Required changes**:
1. Hide the coaching/template sidebar on mobile, add a toggle button to show it as a slide-over.
2. Ensure the input box stays above the mobile keyboard:
```tsx
// Add to the chat input container:
className="fixed bottom-0 left-0 right-0 md:relative md:bottom-auto p-4 bg-white dark:bg-gray-900"
```

### Task 8.4: Responsive Voice Page

**File**: `Pravaha/frontend/src/components/component/voice-call.tsx`

**Required changes**:
1. Stack the call controls and coaching panel vertically on mobile:
```tsx
className="flex flex-col lg:flex-row gap-4"
```
2. Ensure phone number input and call button are large enough for touch (min 44px tap targets).

---

## Execution Order

| Order | Block | Priority | Effort | Why This Order |
|-------|-------|----------|--------|----------------|
| 1 | Block 1: Fix Runtime Crashes | CRITICAL | Small | CRM + onboarding endpoints crash without these DB methods |
| 2 | Block 7: Security Fixes | CRITICAL | Small | Hardcoded secrets are a security risk |
| 3 | Block 2: Real Analytics | High | Medium | Dashboard shows fake data — undermines trust |
| 4 | Block 5: Onboarding Upload | High | Small | Onboarding is broken without real uploads |
| 5 | Block 4: WebSocket Coaching | High | Medium | Key USP — real-time coaching during calls |
| 6 | Block 3: Automation Execution | Medium | Medium | Automations exist but don't do real work |
| 7 | Block 6: Global Search | Medium | Medium | Nice-to-have polish feature |
| 8 | Block 8: Mobile Responsiveness | Medium | Medium | Needed for field sales reps |

---

## Verification Checklist

After implementing all blocks, verify these end-to-end flows work:

- [ ] **Register → Login → Chat**: New user registers, logs in, chats with AI — persists across server restart
- [ ] **Onboarding flow**: Admin completes all 5 steps — PDFs actually upload, AI trains, chat works, proposal generated
- [ ] **HubSpot connect**: OAuth flow completes without AttributeError, tokens stored in MongoDB
- [ ] **CRM sync**: After connecting HubSpot, buyer chat creates contact, proposal creates deal — sync log shows events
- [ ] **Dashboard analytics**: Numbers reflect actual system activity, not hardcoded data
- [ ] **Voice call + coaching**: Start call → WebSocket connects → coaching tips appear in real-time → summary displayed after call
- [ ] **Automation run**: Trigger "summarize_transcript" automation → returns real LLM-generated summary
- [ ] **Global search**: Ctrl+K → type query → see results from documents, proposals, and calls
- [ ] **Mobile**: Dashboard, chat, and voice pages render correctly at 375px width
- [ ] **Security**: JWT uses env var secret, webhook signature verified, all HTML sanitized

---

*Based on: Full codebase audit of Pravaha backend (28 files) and frontend (20+ pages/components)*
*Original plan: IMPLEMENTATION_PLAN.md (154 items) — ~75% already implemented*
