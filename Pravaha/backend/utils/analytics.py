# utils/analytics.py
"""
Real analytics computation from MongoDB collections.
Replaces the previous hardcoded analytics_summary dictionary.
"""

from datetime import datetime, timedelta
from utils.database import db


def get_analytics_summary() -> dict:
    """
    Computes real analytics from MongoDB collections.
    Called by: routers/admin/__init__.py (GET /admin/analytics)

    Returns dict with keys matching what the frontend dashboard expects.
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

    # 7-day interaction series
    interactions_series = []
    for i in range(7):
        day_start = seven_days_ago + timedelta(days=i)
        day_end = day_start + timedelta(days=1)
        day_chats = chats.count_documents({"created_at": {"$gte": day_start, "$lt": day_end}})
        day_emails = email_campaigns.count_documents({"created_at": {"$gte": day_start, "$lt": day_end}})
        day_calls = calls.count_documents({"created_at": {"$gte": day_start, "$lt": day_end}})
        interactions_series.append(day_chats + day_emails + day_calls)

    recent_interactions = sum(interactions_series)
    prev_interactions = 0  # Would need more complex calculation, default to 0
    interactions_growth = _growth_rate(recent_interactions, prev_interactions) if prev_interactions > 0 else 0

    # --- Proposal views ---
    pipeline = [{"$group": {"_id": None, "total": {"$sum": "$views"}}}]
    views_result = list(proposals.aggregate(pipeline))
    total_views = views_result[0]["total"] if views_result else 0

    views_growth = 0  # Simplified for now
    views_series = _daily_series(proposals, "last_view_at", seven_days_ago, now)

    # --- Active leads (unique buyer emails) ---
    buyer_pipeline = [
        {"$unwind": "$buyer_sessions"},
        {"$group": {"_id": "$buyer_sessions.buyer_email"}},
        {"$count": "total"}
    ]
    leads_result = list(proposals.aggregate(buyer_pipeline))
    total_leads = leads_result[0]["total"] if leads_result else 0

    leads_growth = 0  # Simplified for now
    leads_series = [0] * 7  # Placeholder

    # --- Recent leads ---
    recent_leads_pipeline = [
        {"$unwind": "$buyer_sessions"},
        {"$sort": {"buyer_sessions.started_at": -1}},
        {"$limit": 5},
        {"$project": {
            "name": "$buyer_sessions.buyer_name",
            "email": "$buyer_sessions.buyer_email",
            "source": {"$literal": "proposal"},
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
            "growthRate": interactions_growth,
            "data": interactions_series
        },
        "visitors": {
            "title": "Proposal Views",
            "count": total_views,
            "growthRate": views_growth,
            "data": views_series
        },
        "activeleads": {
            "title": "Active Leads",
            "count": total_leads,
            "growthRate": leads_growth,
            "data": leads_series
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
    """Calculate percentage growth between two periods."""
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
