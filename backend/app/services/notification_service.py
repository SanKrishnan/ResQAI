"""
Database operations for Notifications and NotificationPreferences.
Supports individual notifications and system-wide operational alerts.
"""

from datetime import datetime, timezone
from typing import List, Optional, Tuple

from sqlalchemy.orm import Session

from app.models.notification import Notification, NotificationPreference
from app.models.user import User
from app.schemas.notification import NotificationPreferenceUpdateRequest
from app.services.activity_service import log_activity


# Configurable low-stock threshold
LOW_STOCK_THRESHOLD = 10.0


def add_broadcast_notification(
    db: Session,
    title: str,
    message: str,
    notification_type: str = "general",
) -> int:
    """
    Add a notification for every active registered user.

    Does not commit. The calling service controls the transaction.
    """

    users = (
        db.query(User)
        .filter(User.is_active.is_(True))
        .all()
    )

    notifications = [
        Notification(
            user_id=user.id,
            title=title,
            message=message,
            notification_type=notification_type,
            is_read=False,
        )
        for user in users
    ]

    if notifications:
        db.add_all(notifications)

    return len(notifications)


# ── Notifications ──────────────────────────────────────────

def create_notification(
    db: Session,
    user_id: str,
    title: str,
    message: str,
    notification_type: str = "general",
) -> Notification:

    n = Notification(
        user_id=user_id,
        title=title,
        message=message,
        notification_type=notification_type,
        is_read=False,
    )

    db.add(n)
    db.commit()
    db.refresh(n)

    return n


def get_all_notifications(
    db: Session,
    user_id: str
) -> Tuple[int, List[Notification]]:

    q = (
        db.query(Notification)
        .filter(Notification.user_id == user_id)
        .order_by(Notification.created_at.desc())
    )

    items = q.all()

    return len(items), items


def get_unread_notifications(
    db: Session,
    user_id: str
) -> Tuple[int, List[Notification]]:

    q = (
        db.query(Notification)
        .filter(
            Notification.user_id == user_id,
            Notification.is_read == False,
        )
        .order_by(Notification.created_at.desc())
    )

    items = q.all()

    return len(items), items


def mark_notification_read(
    db: Session,
    user_id: str,
    notification_id: str,
) -> Optional[Notification]:

    n = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.user_id == user_id,
        )
        .first()
    )

    if n is None:
        return None

    if not n.is_read:

        n.is_read = True
        n.read_at = datetime.now(timezone.utc)

        log_activity(
            db,
            user_id=user_id,
            action="notification_read",
            description=f"Notification '{n.title}' marked as read.",
        )

        db.commit()
        db.refresh(n)

    return n


# ── Preferences ────────────────────────────────────────────

def get_notification_preferences(
    db: Session,
    user_id: str,
) -> Optional[NotificationPreference]:

    return (
        db.query(NotificationPreference)
        .filter(NotificationPreference.user_id == user_id)
        .first()
    )


def update_notification_preferences(
    db: Session,
    user_id: str,
    data: NotificationPreferenceUpdateRequest,
) -> NotificationPreference:

    prefs = get_notification_preferences(db, user_id)

    if prefs is None:
        prefs = NotificationPreference(user_id=user_id)
        db.add(prefs)

    updates = data.model_dump(exclude_none=True)

    for field, value in updates.items():
        setattr(prefs, field, value)

    db.commit()
    db.refresh(prefs)

    if updates:

        changed = ", ".join(updates.keys())

        log_activity(
            db,
            user_id=user_id,
            action="updated_notification_preferences",
            description=f"Notification preferences updated: {changed}.",
        )

        db.commit()

    return prefs
def notify_admins_of_new_sos(db: Session, sos_request) -> int:
    """
    Notify all active administrators when a citizen submits a new SOS.
    """

    admins = (
        db.query(User)
        .filter(
            User.role == "admin",
            User.is_active.is_(True),
        )
        .all()
    )

    if not admins:
        return 0

    title = f"New SOS Alert: {sos_request.emergency_type}"

    message = (
        f"New emergency request submitted by "
        f"{sos_request.citizen_name}. "
        f"Location: {sos_request.location_address}. "
        f"People affected: {sos_request.people_affected}. "
        f"SOS ID: {sos_request.id}"
    )

    notifications = [
        Notification(
            user_id=admin.id,
            title=title,
            message=message,
            notification_type="emergency",
            is_read=False,
        )
        for admin in admins
    ]

    try:
        db.add_all(notifications)
        db.commit()
        return len(notifications)

    except Exception:
        db.rollback()
        import logging
        logging.exception("Failed to create admin SOS notifications.")
        return 0