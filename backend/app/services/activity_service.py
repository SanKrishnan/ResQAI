"""
app/services/activity_service.py
──────────────────────────────────
Database operations for UserActivity / history.
"""

from typing import List, Optional, Tuple

from sqlalchemy.orm import Session

from app.models.activity import UserActivity


def log_activity(
    db: Session,
    user_id: str,
    action: str,
    description: str,
    emergency_request_id: Optional[str] = None,
) -> UserActivity:
    """
    Insert a single UserActivity record and flush it into the current
    transaction without committing.  The caller is responsible for
    calling db.commit() — this keeps the write atomic with whatever
    else the caller is already doing in the same session.

    Parameters
    ----------
    db                   : active SQLAlchemy session
    user_id              : ID of the user performing the action
    action               : short snake_case label, e.g. "login"
    description          : human-readable sentence describing what happened
    emergency_request_id : optional FK to an emergency request
    """
    entry = UserActivity(
        user_id=user_id,
        action=action,
        description=description,
        emergency_request_id=emergency_request_id,
    )
    db.add(entry)
    db.flush()
    return entry


def get_user_activities(db: Session, user_id: str) -> Tuple[int, List[UserActivity]]:
    items = (
        db.query(UserActivity)
        .filter(UserActivity.user_id == user_id)
        .order_by(UserActivity.created_at.desc())
        .all()
    )
    return len(items), items


def get_activity_by_request_id(
    db: Session, user_id: str, request_id: str
) -> Optional[List[UserActivity]]:
    """Return all activity entries for a specific emergency request owned by the user."""
    items = (
        db.query(UserActivity)
        .filter(
            UserActivity.user_id == user_id,
            UserActivity.emergency_request_id == request_id,
        )
        .order_by(UserActivity.created_at.desc())
        .all()
    )
    return items if items else None
