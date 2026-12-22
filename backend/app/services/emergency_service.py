"""
app/services/emergency_service.py
──────────────────────────────────
Database operations for EmergencyAssistanceRequests.
"""

from typing import List, Optional, Tuple

from sqlalchemy.orm import Session

from app.models.emergency import EmergencyAssistanceRequest
from app.models.activity import UserActivity
from app.schemas.emergency import EmergencyRequestCreate


def create_emergency_request(
    db: Session, user_id: str, data: EmergencyRequestCreate
) -> EmergencyAssistanceRequest:
    """Submit a new emergency assistance request (always starts as 'pending')."""
    req = EmergencyAssistanceRequest(
        user_id=user_id,
        request_type=data.request_type,
        description=data.description,
        status="pending",
        latitude=data.latitude,
        longitude=data.longitude,
        location_address=data.location_address,
        people_affected=data.people_affected,
        contact_phone=data.contact_phone,
    )
    db.add(req)
    db.flush()

    # Log the submission as a user activity
    activity = UserActivity(
        user_id=user_id,
        emergency_request_id=req.id,
        action="submitted_request",
        description=f"Submitted a '{data.request_type}' emergency request.",
    )
    db.add(activity)

    db.commit()
    db.refresh(req)
    return req


def get_user_requests(
    db: Session, user_id: str
) -> Tuple[int, List[EmergencyAssistanceRequest]]:
    items = (
        db.query(EmergencyAssistanceRequest)
        .filter(EmergencyAssistanceRequest.user_id == user_id)
        .order_by(EmergencyAssistanceRequest.created_at.desc())
        .all()
    )
    return len(items), items


def get_request_by_id(
    db: Session, user_id: str, request_id: str
) -> Optional[EmergencyAssistanceRequest]:
    """Return a request only if it belongs to the requesting user."""
    return (
        db.query(EmergencyAssistanceRequest)
        .filter(
            EmergencyAssistanceRequest.id == request_id,
            EmergencyAssistanceRequest.user_id == user_id,
        )
        .first()
    )
