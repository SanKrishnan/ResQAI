"""
app/routers/notifications.py
──────────────────────────────
Notification endpoints:
  GET   /api/notifications
  GET   /api/notifications/unread
  PATCH /api/notifications/{notification_id}/read
  GET   /api/notifications/preferences
  PUT   /api/notifications/preferences
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.notification import (
    NotificationListResponse,
    NotificationPreferenceResponse,
    NotificationPreferenceUpdateRequest,
    NotificationResponse,
)
from app.services.notification_service import (
    get_all_notifications,
    get_notification_preferences,
    get_unread_notifications,
    mark_notification_read,
    update_notification_preferences,
    create_notification,
)
from app.services.activity_service import log_activity

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


@router.get(
    "",
    response_model=NotificationListResponse,
    summary="Get all notifications",
)
def list_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Returns all notifications for the authenticated user, newest first."""
    total, items = get_all_notifications(db, current_user.id)
    return NotificationListResponse(total=total, notifications=items)


@router.get(
    "/unread",
    response_model=NotificationListResponse,
    summary="Get unread notifications",
)
def list_unread_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Returns only unread notifications for the authenticated user."""
    total, items = get_unread_notifications(db, current_user.id)
    return NotificationListResponse(total=total, notifications=items)


@router.patch(
    "/{notification_id}/read",
    response_model=NotificationResponse,
    summary="Mark a notification as read",
)
def read_notification(
    notification_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Mark a specific notification as read.
    Returns 404 if the notification does not exist or belongs to another user.
    """
    n = mark_notification_read(db, current_user.id, notification_id)
    if n is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found.",
        )
    return n


@router.get(
    "/preferences",
    response_model=NotificationPreferenceResponse,
    summary="Get notification preferences",
)
def get_preferences(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Returns the authenticated user's notification preferences."""
    prefs = get_notification_preferences(db, current_user.id)
    if prefs is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification preferences not found.",
        )
    return prefs


@router.put(
    "/preferences",
    response_model=NotificationPreferenceResponse,
    summary="Update notification preferences",
)
def update_preferences(
    data: NotificationPreferenceUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update one or more notification preference settings.
    Only fields that are provided will be updated.
    """
    return update_notification_preferences(db, current_user.id, data)


# ── DEV-ONLY ──────────────────────────────────────────────────────────────────
# POST /api/notifications/test
#
# Creates a fixed sample notification for the authenticated user so you can
# immediately test GET /api/notifications, unread counts, and mark-as-read
# without needing a real event to trigger a notification.
#
# ⚠  DISABLE BEFORE PRODUCTION:
#    Set ENABLE_TEST_ENDPOINTS=False in your .env file.
#    That makes the endpoint return 403 without removing any code.
# ─────────────────────────────────────────────────────────────────────────────

@router.post(
    "/test",
    response_model=NotificationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="[DEV ONLY] Create a test notification",
    description=(
        "**Development use only.** Creates a sample emergency notification for "
        "the currently authenticated user so you can test the notification "
        "endpoints without waiting for a real event.\n\n"
        "Disable this endpoint before going to production by setting "
        "`ENABLE_TEST_ENDPOINTS=False` in your `.env` file."
    ),
    tags=["Dev Tools"],
)
def create_test_notification(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Inserts a fixed test notification for the logged-in user and returns it.
    The notification is real: it appears in GET /api/notifications, counts
    toward unread totals, and can be marked as read via PATCH ./{id}/read.
    """
    if not settings.ENABLE_TEST_ENDPOINTS:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Test endpoints are disabled in this environment.",
        )

    notification = create_notification(
        db=db,
        user_id=current_user.id,
        title="Test Emergency Alert",
        message="This is a test notification for verifying the notification module.",
        notification_type="emergency",
    )

    log_activity(
        db,
        user_id=current_user.id,
        action="created_test_notification",
        description=f"Dev test notification created (id: {notification.id}).",
    )
    db.commit()

    return notification
