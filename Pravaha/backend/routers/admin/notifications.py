"""
Admin notification endpoints — alerts for buyer engagement, proposal events, etc.
"""
from fastapi import APIRouter, Depends
from utils.auth import get_current_user, is_admin
from utils.database import APP_DB_NAME, Database

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("/")
async def list_notifications(
    limit: int = 30,
    unread_only: bool = False,
    _: dict = Depends(is_admin),
):
    db = Database(APP_DB_NAME)
    notifications = db.get_notifications(limit=limit, unread_only=unread_only)
    unread_count = db.get_unread_notification_count()
    return {"notifications": notifications, "unread_count": unread_count}


@router.get("/unread_count")
async def unread_count(_: dict = Depends(is_admin)):
    db = Database(APP_DB_NAME)
    return {"unread_count": db.get_unread_notification_count()}


@router.post("/{notification_id}/read")
async def mark_read(notification_id: str, _: dict = Depends(is_admin)):
    db = Database(APP_DB_NAME)
    db.mark_notification_read(notification_id)
    return {"status": "ok"}


@router.post("/read_all")
async def mark_all_read(_: dict = Depends(is_admin)):
    db = Database(APP_DB_NAME)
    count = db.mark_all_notifications_read()
    return {"status": "ok", "marked": count}
