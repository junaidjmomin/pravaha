# Sales Coach Tab — Complete Implementation Plan

> **Generated**: 2026-03-25
> **Purpose**: Detailed spec for building a dedicated Sales Coach dashboard tab that consolidates real-time coaching, call history, coaching analytics, rep performance, and coaching customization into one powerful view.

---

## Table of Contents

1. [Overview](#overview)
2. [Current State](#current-state)
3. [Target Architecture](#target-architecture)
4. [Backend Tasks](#backend-tasks)
5. [Frontend Tasks](#frontend-tasks)
6. [Database Schema](#database-schema)
7. [API Endpoints](#api-endpoints)
8. [Component Breakdown](#component-breakdown)
9. [File-by-File Implementation](#file-by-file-implementation)
10. [Dependency & Config Changes](#dependency--config-changes)

---

## Overview

The Sales Coach tab is a dedicated `/dashboard/coaching` page that gives sales reps and managers a single view of:

1. **Live Coaching** — Active call coaching panel with WebSocket tips
2. **Call History + Coaching Audit** — Every call with its coaching tips persisted and reviewable
3. **Coaching Analytics** — How effective coaching tips are (adopted, ignored, impact on outcomes)
4. **Rep Performance** — Per-rep coaching stats, improvement trends
5. **Coaching Playbook** — Customizable objection templates, coaching rules, trigger thresholds
6. **Cross-Channel Intelligence** — Buyer chat signals, email engagement, proposal views feeding coaching recommendations

---

## Current State

### What Already Works

| Feature | File(s) | Status |
|---------|---------|--------|
| Real-time WebSocket coaching | `backend/main.py` (WebSocket), `utils/coaching.py` | ✅ Working — tips pushed during active VAPI calls |
| Coaching LLM engine | `utils/coaching.py` | ✅ Working — Groq Llama 3.1 8B analyzes utterances |
| VAPI webhook → coaching pipeline | `backend/main.py` `/webhook/vapi` | ✅ Working — parses transcript, triggers coaching |
| Voice call UI with coaching overlay | `frontend/src/components/component/voice-call.tsx` | ✅ Working — shows tips, summary, CRM notes |
| Role-based chat (TEAM = coach) | `utils/chatbot.py`, `frontend/src/app/chat/page.tsx` | ✅ Working — objection templates, 2-sentence coach |
| Sales team chatbot page | `frontend/src/app/salesteam_chatbot/page.tsx` | ✅ Working — dedicated coaching chat with templates |
| Intelligence panels | `routers/admin/intelligence.py`, `frontend/src/components/intelligence/` | ✅ Working — daily brief + next-best-action |
| Call initiation + status + summary | `utils/call.py`, `routers/admin/call.py` | ✅ Working — objection/signal detection in summaries |
| Automation framework | `utils/automations.py`, `routers/admin/automations.py` | ✅ CRUD works, execution logic for 5 types |

### What's Missing

| Gap | Impact |
|-----|--------|
| No dedicated `/dashboard/coaching` page | Reps have to go to Voice page to see coaching; managers have no coaching overview |
| Coaching tips NOT persisted to MongoDB | Tips vanish after WebSocket disconnect — no audit trail |
| No coaching analytics | Can't measure tip adoption rate, accuracy, or impact on deal outcomes |
| No per-rep performance tracking | Manager can't compare coached vs uncoached calls |
| Objection templates hardcoded | Admin can't customize coaching playbook without code changes |
| No coaching tip feedback mechanism | Rep can't mark tip as "helpful" or "not relevant" |
| Automation scheduling not active | Manager daily brief and reminder automations don't auto-trigger |

---

## Target Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                   /dashboard/coaching (Sales Coach Tab)              │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │ Active Call   │  │ Call History  │  │ Coaching     │              │
│  │ Coaching      │  │ + Tips Audit │  │ Analytics    │              │
│  │ (WebSocket)   │  │ (MongoDB)    │  │ (Aggregated) │              │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘              │
│         │                 │                  │                       │
│  ┌──────┴───────┐  ┌──────┴───────┐  ┌──────┴───────┐              │
│  │ Rep          │  │ Coaching     │  │ Quick Coach   │              │
│  │ Leaderboard  │  │ Playbook     │  │ Chat          │              │
│  │ (per-rep)    │  │ (templates)  │  │ (inline)      │              │
│  └──────────────┘  └──────────────┘  └──────────────┘              │
└─────────────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        Backend (FastAPI)                             │
│                                                                     │
│  GET  /admin/coaching/stats          Coaching analytics summary     │
│  GET  /admin/coaching/history        Call history with tips          │
│  GET  /admin/coaching/history/:id    Single call detail + all tips  │
│  POST /admin/coaching/tip/:id/feedback  Rep marks tip helpful/not   │
│  GET  /admin/coaching/playbook       List custom templates          │
│  POST /admin/coaching/playbook       Create/update template         │
│  DELETE /admin/coaching/playbook/:id Delete template                │
│  GET  /admin/coaching/leaderboard    Per-rep coaching performance   │
│  WS   /ws/coaching/{call_id}         Real-time tips (already exists)│
└─────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     MongoDB Collections                             │
│                                                                     │
│  coaching_tips     — Every tip pushed during calls                  │
│  coaching_feedback — Rep feedback on tips (helpful / not relevant)  │
│  coaching_playbook — Custom objection templates + coaching rules    │
│  calls             — Extended with coaching_tip_ids + outcomes      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Backend Tasks

### Task B1: Persist Coaching Tips to MongoDB

**File**: `Pravaha/backend/main.py` (WebSocket handler + VAPI webhook)
**File**: `Pravaha/backend/utils/database.py` (new methods)

Currently, coaching tips are generated in `coaching.py` and sent via WebSocket but **never saved**. They need to be persisted.

#### Changes to `main.py` — WebSocket handler

In the VAPI webhook handler, **after** sending the tip over WebSocket, save it to MongoDB:

```python
# After: await websocket.send_json(tip)
# Add:
tip_doc = {
    "tip_id": str(uuid.uuid4()),
    "call_id": call_id,
    "type": tip.get("type"),           # objection | signal | question | opportunity
    "subtype": tip.get("subtype"),     # e.g. "pricing", "competitor"
    "detected": tip.get("detected"),
    "suggested_response": tip.get("suggested_response"),
    "relevant_document": tip.get("relevant_document"),
    "urgency": tip.get("urgency"),     # high | medium | low
    "utterance": latest_utterance,     # the customer text that triggered this
    "timestamp": datetime.utcnow(),
    "feedback": None,                  # will be set by rep later
}
db.save_coaching_tip(tip_doc)
```

#### New database methods in `utils/database.py`

```python
def save_coaching_tip(self, tip: dict) -> None:
    """
    Collection: 'coaching_tips'
    Insert a coaching tip document.
    """
    self.db["coaching_tips"].insert_one(tip)

def get_coaching_tips_for_call(self, call_id: str) -> list:
    """
    Collection: 'coaching_tips'
    Return all tips for a specific call, sorted by timestamp.
    """
    cursor = self.db["coaching_tips"].find(
        {"call_id": call_id},
        {"_id": 0}
    ).sort("timestamp", 1)
    return list(cursor)

def get_coaching_history(self, limit: int = 50, rep_id: str = None) -> list:
    """
    Collection: 'coaching_tips'
    Return recent coaching tips, optionally filtered by rep.
    Join with calls collection to get call metadata.
    """
    match = {}
    if rep_id:
        match["rep_id"] = rep_id
    pipeline = [
        {"$match": match},
        {"$sort": {"timestamp": -1}},
        {"$limit": limit},
        {"$lookup": {
            "from": "calls",
            "localField": "call_id",
            "foreignField": "call_id",
            "as": "call_info"
        }},
        {"$unwind": {"path": "$call_info", "preserveNullAndEmpty": True}},
    ]
    return list(self.db["coaching_tips"].aggregate(pipeline))

def update_coaching_tip_feedback(self, tip_id: str, feedback: str, rep_id: str) -> bool:
    """
    Collection: 'coaching_tips'
    feedback: 'helpful' | 'not_relevant' | 'used'
    """
    result = self.db["coaching_tips"].update_one(
        {"tip_id": tip_id},
        {"$set": {
            "feedback": feedback,
            "feedback_by": rep_id,
            "feedback_at": datetime.utcnow()
        }}
    )
    return result.modified_count > 0

def get_coaching_stats(self, days: int = 30) -> dict:
    """
    Aggregate coaching analytics for the last N days.
    Returns: total_tips, tips_by_type, feedback_breakdown,
             avg_tips_per_call, top_objections, adoption_rate
    """
    cutoff = datetime.utcnow() - timedelta(days=days)
    tips_col = self.db["coaching_tips"]

    total = tips_col.count_documents({"timestamp": {"$gte": cutoff}})
    with_feedback = tips_col.count_documents({
        "timestamp": {"$gte": cutoff},
        "feedback": {"$ne": None}
    })
    helpful = tips_col.count_documents({
        "timestamp": {"$gte": cutoff},
        "feedback": "helpful"
    })

    # Tips by type
    type_pipeline = [
        {"$match": {"timestamp": {"$gte": cutoff}}},
        {"$group": {"_id": "$type", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]
    tips_by_type = {
        doc["_id"]: doc["count"]
        for doc in tips_col.aggregate(type_pipeline)
    }

    # Top objection subtypes
    objection_pipeline = [
        {"$match": {"timestamp": {"$gte": cutoff}, "type": "objection"}},
        {"$group": {"_id": "$subtype", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5},
    ]
    top_objections = [
        {"subtype": doc["_id"], "count": doc["count"]}
        for doc in tips_col.aggregate(objection_pipeline)
    ]

    # Unique calls coached
    unique_calls = len(tips_col.distinct("call_id", {"timestamp": {"$gte": cutoff}}))

    return {
        "total_tips": total,
        "tips_by_type": tips_by_type,
        "unique_calls_coached": unique_calls,
        "avg_tips_per_call": round(total / unique_calls, 1) if unique_calls > 0 else 0,
        "feedback_count": with_feedback,
        "helpful_count": helpful,
        "adoption_rate": round(helpful / with_feedback * 100, 1) if with_feedback > 0 else 0,
        "top_objections": top_objections,
        "period_days": days,
    }
```

---

### Task B2: Coaching Playbook CRUD

**File**: `Pravaha/backend/utils/database.py` (new methods)
**File**: `Pravaha/backend/routers/admin/coaching.py` (NEW file)

The coaching playbook lets admins create/edit/delete custom objection templates and coaching rules.

#### New database methods

```python
def get_coaching_playbook(self) -> list:
    """
    Collection: 'coaching_playbook'
    Return all playbook entries sorted by category then priority.
    """
    return list(self.db["coaching_playbook"].find(
        {}, {"_id": 0}
    ).sort([("category", 1), ("priority", 1)]))

def upsert_playbook_entry(self, entry: dict) -> str:
    """
    Collection: 'coaching_playbook'
    Upsert a playbook entry by entry_id.
    entry should contain:
    {
        "entry_id": "uuid",
        "category": "objection" | "signal" | "question",
        "trigger_phrase": "too expensive",
        "label": "Price Objection",
        "suggested_response": "Let me show you the ROI...",
        "urgency": "high",
        "priority": 1,
        "enabled": True,
        "created_by": "admin",
        "updated_at": datetime
    }
    """
    entry["updated_at"] = datetime.utcnow()
    self.db["coaching_playbook"].update_one(
        {"entry_id": entry["entry_id"]},
        {"$set": entry},
        upsert=True
    )
    return entry["entry_id"]

def delete_playbook_entry(self, entry_id: str) -> bool:
    result = self.db["coaching_playbook"].delete_one({"entry_id": entry_id})
    return result.deleted_count > 0
```

#### New router: `routers/admin/coaching.py`

```python
"""
Coaching router — coaching history, analytics, playbook management.
"""
from datetime import datetime
from typing import Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from utils.auth import is_admin, get_current_user
from utils.database import db

router = APIRouter(prefix="/coaching", tags=["coaching"])


# ── Models ──────────────────────────────────────────────────────────────

class TipFeedbackRequest(BaseModel):
    feedback: str = Field(pattern="^(helpful|not_relevant|used)$")

class PlaybookEntryRequest(BaseModel):
    entry_id: Optional[str] = None
    category: str = Field(pattern="^(objection|signal|question)$")
    trigger_phrase: str = Field(min_length=2, max_length=200)
    label: str = Field(min_length=2, max_length=100)
    suggested_response: str = Field(min_length=5, max_length=500)
    urgency: str = Field(default="medium", pattern="^(high|medium|low)$")
    priority: int = Field(default=5, ge=1, le=10)
    enabled: bool = True


# ── Coaching History ────────────────────────────────────────────────────

@router.get("/history")
async def coaching_history(
    limit: int = 50,
    rep_id: Optional[str] = None,
    _: str = Depends(is_admin),
):
    """Return recent coaching tips with call metadata."""
    return db.get_coaching_history(limit=limit, rep_id=rep_id)


@router.get("/history/{call_id}")
async def coaching_call_detail(call_id: str, _: str = Depends(is_admin)):
    """Return all coaching tips for a specific call."""
    tips = db.get_coaching_tips_for_call(call_id)
    if not tips:
        raise HTTPException(status_code=404, detail="No tips found for this call")
    return {"call_id": call_id, "tips": tips, "count": len(tips)}


# ── Tip Feedback ────────────────────────────────────────────────────────

@router.post("/tip/{tip_id}/feedback")
async def submit_tip_feedback(
    tip_id: str,
    body: TipFeedbackRequest,
    current_user: dict = Depends(get_current_user),
):
    """Rep marks a coaching tip as helpful, not_relevant, or used."""
    updated = db.update_coaching_tip_feedback(
        tip_id, body.feedback, current_user.get("username", "unknown")
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Tip not found")
    return {"status": "ok", "tip_id": tip_id, "feedback": body.feedback}


# ── Coaching Analytics ──────────────────────────────────────────────────

@router.get("/stats")
async def coaching_stats(days: int = 30, _: str = Depends(is_admin)):
    """Aggregated coaching analytics for the last N days."""
    return db.get_coaching_stats(days=days)


# ── Coaching Leaderboard ────────────────────────────────────────────────

@router.get("/leaderboard")
async def coaching_leaderboard(_: str = Depends(is_admin)):
    """Per-rep coaching performance: total calls, tips received, adoption rate."""
    tips_col = db.db["coaching_tips"]
    pipeline = [
        {"$group": {
            "_id": "$rep_id",
            "total_tips": {"$sum": 1},
            "helpful": {"$sum": {"$cond": [{"$eq": ["$feedback", "helpful"]}, 1, 0]}},
            "used": {"$sum": {"$cond": [{"$eq": ["$feedback", "used"]}, 1, 0]}},
            "not_relevant": {"$sum": {"$cond": [{"$eq": ["$feedback", "not_relevant"]}, 1, 0]}},
            "calls": {"$addToSet": "$call_id"},
        }},
        {"$project": {
            "rep_id": "$_id",
            "_id": 0,
            "total_tips": 1,
            "helpful": 1,
            "used": 1,
            "not_relevant": 1,
            "total_calls": {"$size": "$calls"},
            "adoption_rate": {
                "$cond": [
                    {"$gt": [{"$add": ["$helpful", "$used", "$not_relevant"]}, 0]},
                    {"$round": [
                        {"$multiply": [
                            {"$divide": [
                                {"$add": ["$helpful", "$used"]},
                                {"$add": ["$helpful", "$used", "$not_relevant"]}
                            ]},
                            100
                        ]},
                        1
                    ]},
                    0
                ]
            }
        }},
        {"$sort": {"adoption_rate": -1}},
    ]
    return list(tips_col.aggregate(pipeline))


# ── Coaching Playbook ───────────────────────────────────────────────────

@router.get("/playbook")
async def get_playbook(_: str = Depends(is_admin)):
    """List all playbook entries."""
    return db.get_coaching_playbook()


@router.post("/playbook")
async def upsert_playbook(
    body: PlaybookEntryRequest,
    current_user: dict = Depends(get_current_user),
    _: str = Depends(is_admin),
):
    """Create or update a coaching playbook entry."""
    entry = body.model_dump()
    entry["entry_id"] = entry.get("entry_id") or str(uuid4())
    entry["created_by"] = current_user.get("username", "admin")
    entry_id = db.upsert_playbook_entry(entry)
    return {"status": "ok", "entry_id": entry_id}


@router.delete("/playbook/{entry_id}")
async def delete_playbook(entry_id: str, _: str = Depends(is_admin)):
    """Delete a playbook entry."""
    deleted = db.delete_playbook_entry(entry_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Entry not found")
    return {"status": "ok"}
```

#### Register the router in `routers/admin/__init__.py`

Add at the top imports:
```python
from .coaching import router as coaching_router
```

Add after existing router includes:
```python
router.include_router(coaching_router)
```

---

### Task B3: Extend WebSocket to Include rep_id

**File**: `Pravaha/backend/main.py`

Currently the WebSocket handler doesn't track which rep is connected. Add `rep_id` to the connection so tips can be attributed:

```python
@app.websocket("/ws/coaching/{call_id}")
async def coaching_websocket(websocket: WebSocket, call_id: str):
    await websocket.accept()
    # Extract rep_id from query param: ws://host/ws/coaching/123?rep_id=admin
    rep_id = websocket.query_params.get("rep_id", "unknown")
    active_coaching_sessions[call_id] = {"ws": websocket, "rep_id": rep_id}
    # ... rest of handler
```

Then in the VAPI webhook, when saving tips, include `rep_id` from the session:

```python
session = active_coaching_sessions.get(call_id)
if session:
    tip_doc["rep_id"] = session["rep_id"]
    await session["ws"].send_json(tip)
    db.save_coaching_tip(tip_doc)
```

---

## Frontend Tasks

### Task F1: Create `/dashboard/coaching` Page

**File**: `Pravaha/frontend/src/app/dashboard/coaching/page.tsx` (NEW)

This is the main Sales Coach tab. It has 5 sections rendered as a tabbed or scrollable view.

#### Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  🎯 Sales Coach                                    [30 days ▼] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────┐ ┌──────────┐ ┌────────────┐ ┌──────────────────┐  │
│  │ Total   │ │ Calls    │ │ Adoption   │ │ Top Objection    │  │
│  │ Tips    │ │ Coached  │ │ Rate       │ │ Type             │  │
│  │ 342     │ │ 47       │ │ 78.5%      │ │ Pricing (38%)    │  │
│  └─────────┘ └──────────┘ └────────────┘ └──────────────────┘  │
│                                                                 │
│  ┌─── Tabs ────────────────────────────────────────────────┐    │
│  │ [Live Coaching] [Call History] [Playbook] [Leaderboard] │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                 │
│  TAB CONTENT AREA                                               │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                                                         │    │
│  │  (content depends on selected tab)                      │    │
│  │                                                         │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

#### Stat Cards (Top Row)

Fetch from `GET /admin/coaching/stats`:

```tsx
interface CoachingStats {
  total_tips: number;
  unique_calls_coached: number;
  adoption_rate: number;
  avg_tips_per_call: number;
  tips_by_type: Record<string, number>;
  top_objections: { subtype: string; count: number }[];
  helpful_count: number;
  feedback_count: number;
  period_days: number;
}
```

Display 4 stat cards:
- **Total Tips** — `total_tips` with sparkline (optional)
- **Calls Coached** — `unique_calls_coached`
- **Adoption Rate** — `adoption_rate`% with color (green ≥70, yellow 40-70, red <40)
- **Top Objection** — `top_objections[0].subtype` with count

---

### Task F2: Live Coaching Tab Content

Reuse the existing `VoiceCall` component from `components/component/voice-call.tsx` — embed it inline or link to `/dashboard/voice`.

Alternatively, show a "no active call" state with:
- Quick-dial phone number input + "Start Coached Call" button
- Link to the `/dashboard/voice` page
- Recent coaching tips feed (last 10 tips from any call)

---

### Task F3: Call History Tab Content

**Component**: `Pravaha/frontend/src/components/coaching/call-history.tsx` (NEW)

Fetch from `GET /admin/coaching/history?limit=50`:

```
┌──────────────────────────────────────────────────────────────┐
│  📞 Call History                                [Filter ▼]   │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ 📞 Call to +1-555-0123          Mar 24, 2:15 PM       │  │
│  │ Duration: 12m 34s   │  Tips: 5  │  Outcome: Follow-up │  │
│  │                                                        │  │
│  │ Tips:                                                  │  │
│  │  🔴 Pricing objection — "Show ROI calculator"  [👍 ✓] │  │
│  │  🟢 Buying signal — "Prospect asked about onboarding" │  │
│  │  🔵 Feature question — "Reference product-guide.pdf"  │  │
│  │                                                        │  │
│  │ [View Full Transcript]  [View CRM Note]                │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ 📞 Call to +1-555-0456          Mar 23, 10:30 AM      │  │
│  │ Duration: 8m 12s    │  Tips: 3  │  Outcome: Closed    │  │
│  │ ...                                                    │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

Each call card is expandable to show:
- All coaching tips with feedback status (helpful ✓ / not relevant ✗ / no feedback)
- Feedback buttons (rep can mark tips after the fact)
- Link to full transcript
- CRM note preview

---

### Task F4: Coaching Playbook Tab Content

**Component**: `Pravaha/frontend/src/components/coaching/playbook-editor.tsx` (NEW)

Fetch from `GET /admin/coaching/playbook`:

```
┌──────────────────────────────────────────────────────────────┐
│  📋 Coaching Playbook                    [+ Add Template]    │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  OBJECTIONS                                                  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ 💸 Price Objection           Priority: 1   [ON]       │  │
│  │ Trigger: "too expensive", "budget", "cost"            │  │
│  │ Response: "Let me show you the ROI — most customers   │  │
│  │           see 3x return within 6 months."             │  │
│  │ Urgency: High                                         │  │
│  │                                    [Edit] [Delete]    │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ 🏢 Competitor Mention        Priority: 2   [ON]       │  │
│  │ Trigger: "already use", "competitor", "alternative"   │  │
│  │ Response: "What specifically do you value about your  │  │
│  │           current solution? We often integrate with…" │  │
│  │ Urgency: High                                         │  │
│  │                                    [Edit] [Delete]    │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  BUYING SIGNALS                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ 🟢 Interest Signal           Priority: 3   [ON]       │  │
│  │ Trigger: "onboarding", "get started", "next steps"    │  │
│  │ Response: "Great — I can have our team walk you       │  │
│  │           through onboarding this week."              │  │
│  │ Urgency: Medium                                       │  │
│  │                                    [Edit] [Delete]    │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

- **Add Template** opens a modal/drawer with the form fields
- Each card has Edit (opens same form pre-filled) and Delete (with confirmation)
- Toggle switch to enable/disable each entry
- Drag-and-drop to reorder priority (optional, stretch goal)

---

### Task F5: Rep Leaderboard Tab Content

**Component**: `Pravaha/frontend/src/components/coaching/leaderboard.tsx` (NEW)

Fetch from `GET /admin/coaching/leaderboard`:

```
┌──────────────────────────────────────────────────────────────┐
│  🏆 Rep Coaching Leaderboard                                │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  #  │ Rep      │ Calls │ Tips │ Helpful │ Used │ Adoption   │
│  ───┼──────────┼───────┼──────┼─────────┼──────┼──────────  │
│  1  │ admin    │  23   │ 142  │   98    │  31  │  90.8% 🟢 │
│  2  │ team     │  15   │  87  │   52    │  18  │  80.5% 🟢 │
│  3  │ rep_3    │   8   │  43  │   15    │   9  │  55.8% 🟡 │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

Color-code adoption rate:
- 🟢 ≥ 70%
- 🟡 40–70%
- 🔴 < 40%

---

### Task F6: Add "Sales Coach" to Sidebar Navigation

**File**: `Pravaha/frontend/src/components/Sidebar.tsx`

Add a new nav item:

```tsx
{
  label: "Sales Coach",
  href: "/dashboard/coaching",
  icon: LuBrain,  // or LuGraduationCap / LuTarget
}
```

Place it between "Voice Calls" and "Settings" in the navigation order.

---

### Task F7: Wire WebSocket to Include rep_id

**File**: `Pravaha/frontend/src/components/component/voice-call.tsx`

When connecting to the coaching WebSocket, include the rep's username:

```tsx
// Current:
const ws = new WebSocket(`ws://...host.../ws/coaching/${callId}`);

// Change to:
const username = localStorage.getItem("username") || "unknown";
const ws = new WebSocket(`ws://...host.../ws/coaching/${callId}?rep_id=${username}`);
```

---

## Database Schema

### Collection: `coaching_tips`

```json
{
  "tip_id": "uuid-v4",
  "call_id": "vapi-call-id",
  "rep_id": "admin",
  "type": "objection",
  "subtype": "pricing",
  "detected": "Customer said the price seems high",
  "suggested_response": "Let me show you the ROI calculator...",
  "relevant_document": "pricing-guide.pdf",
  "urgency": "high",
  "utterance": "This seems really expensive for what it does",
  "timestamp": "2026-03-25T14:32:00Z",
  "feedback": "helpful",
  "feedback_by": "admin",
  "feedback_at": "2026-03-25T14:35:00Z"
}
```

**Indexes**:
- `{"call_id": 1, "timestamp": 1}`
- `{"rep_id": 1, "timestamp": -1}`
- `{"tip_id": 1}` (unique)
- `{"type": 1, "timestamp": -1}`

### Collection: `coaching_playbook`

```json
{
  "entry_id": "uuid-v4",
  "category": "objection",
  "trigger_phrase": "too expensive, budget, cost, pricing",
  "label": "Price Objection",
  "suggested_response": "Let me show you the ROI...",
  "urgency": "high",
  "priority": 1,
  "enabled": true,
  "created_by": "admin",
  "updated_at": "2026-03-25T10:00:00Z"
}
```

**Indexes**:
- `{"entry_id": 1}` (unique)
- `{"category": 1, "priority": 1}`

---

## API Endpoints — Complete Reference

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/admin/coaching/stats` | Admin | Aggregated coaching analytics (last N days) |
| GET | `/admin/coaching/history` | Admin | Recent coaching tips with call metadata |
| GET | `/admin/coaching/history/{call_id}` | Admin | All tips for a specific call |
| POST | `/admin/coaching/tip/{tip_id}/feedback` | Any user | Rep marks tip helpful/not_relevant/used |
| GET | `/admin/coaching/leaderboard` | Admin | Per-rep coaching performance |
| GET | `/admin/coaching/playbook` | Admin | List all playbook templates |
| POST | `/admin/coaching/playbook` | Admin | Create/update playbook template |
| DELETE | `/admin/coaching/playbook/{entry_id}` | Admin | Delete playbook template |

---

## Component Breakdown

### New Files to Create

```
Pravaha/
├── backend/
│   └── routers/
│       └── admin/
│           └── coaching.py              ← NEW: coaching router (8 endpoints)
│
└── frontend/
    └── src/
        ├── app/
        │   └── dashboard/
        │       └── coaching/
        │           └── page.tsx         ← NEW: main coaching page
        │
        └── components/
            └── coaching/               ← NEW directory
                ├── coaching-stats.tsx    ← stat cards row
                ├── call-history.tsx      ← call history + tips audit
                ├── playbook-editor.tsx   ← CRUD for coaching templates
                ├── leaderboard.tsx       ← rep performance table
                └── tip-card.tsx          ← reusable coaching tip display
```

### Existing Files to Modify

| File | Change |
|------|--------|
| `backend/main.py` | Save coaching tips to MongoDB after WebSocket send; add rep_id tracking |
| `backend/utils/database.py` | Add 7 new methods for coaching_tips + coaching_playbook |
| `backend/routers/admin/__init__.py` | Import and include coaching router |
| `frontend/src/components/Sidebar.tsx` | Add "Sales Coach" nav item |
| `frontend/src/components/component/voice-call.tsx` | Send `rep_id` in WebSocket URL |

---

## File-by-File Implementation

### Priority Order

| # | File | Type | Estimated Lines | Priority |
|---|------|------|-----------------|----------|
| 1 | `backend/utils/database.py` | Modify | +80 lines | 🔴 First — everything depends on DB methods |
| 2 | `backend/main.py` | Modify | +15 lines | 🔴 First — persist tips |
| 3 | `backend/routers/admin/coaching.py` | New | ~150 lines | 🔴 First — API endpoints |
| 4 | `backend/routers/admin/__init__.py` | Modify | +2 lines | 🔴 First — register router |
| 5 | `frontend/src/components/coaching/tip-card.tsx` | New | ~80 lines | 🟠 Second — reusable component |
| 6 | `frontend/src/components/coaching/coaching-stats.tsx` | New | ~100 lines | 🟠 Second — stat cards |
| 7 | `frontend/src/components/coaching/call-history.tsx` | New | ~180 lines | 🟠 Second — history list |
| 8 | `frontend/src/components/coaching/playbook-editor.tsx` | New | ~250 lines | 🟡 Third — CRUD UI |
| 9 | `frontend/src/components/coaching/leaderboard.tsx` | New | ~120 lines | 🟡 Third — table |
| 10 | `frontend/src/app/dashboard/coaching/page.tsx` | New | ~200 lines | 🟠 Second — main page |
| 11 | `frontend/src/components/Sidebar.tsx` | Modify | +5 lines | 🟢 Last — add nav item |
| 12 | `frontend/src/components/component/voice-call.tsx` | Modify | +2 lines | 🟢 Last — add rep_id to WS |

**Total estimated new code**: ~1,200 lines

---

## Dependency & Config Changes

### Backend

No new pip dependencies needed. Everything uses existing FastAPI, pymongo, pydantic.

### Frontend

No new npm dependencies needed. Uses existing:
- `react-icons/lu` for icons
- `axios` for API calls
- `framer-motion` for animations (optional)
- Existing chart components for sparklines

### MongoDB Indexes (run once)

```javascript
// Run in MongoDB shell or Compass
db.coaching_tips.createIndex({ call_id: 1, timestamp: 1 })
db.coaching_tips.createIndex({ rep_id: 1, timestamp: -1 })
db.coaching_tips.createIndex({ tip_id: 1 }, { unique: true })
db.coaching_tips.createIndex({ type: 1, timestamp: -1 })
db.coaching_playbook.createIndex({ entry_id: 1 }, { unique: true })
db.coaching_playbook.createIndex({ category: 1, priority: 1 })
```

---

## Success Criteria

When this implementation is complete:

1. ✅ `/dashboard/coaching` page loads with 4 stat cards from real data
2. ✅ Call History tab shows all past calls with their coaching tips
3. ✅ Each coaching tip shows feedback status (helpful / not relevant / no feedback)
4. ✅ Rep can mark any tip as helpful or not relevant
5. ✅ Playbook tab lets admin create/edit/delete coaching templates
6. ✅ Leaderboard shows per-rep adoption rates
7. ✅ Coaching tips are persisted to MongoDB (survive WebSocket disconnect)
8. ✅ Tips include `rep_id` for per-rep tracking
9. ✅ Sidebar shows "Sales Coach" link
10. ✅ All 8 new API endpoints return correct data
11. ✅ Frontend build passes with 0 errors