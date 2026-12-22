"""
app/models/activity.py
──────────────────────
UserActivity table – immutable log of user actions.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


def _now():
    return datetime.now(timezone.utc)


class UserActivity(Base):
    __tablename__ = "user_activities"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    emergency_request_id = Column(
        String(36),
        ForeignKey("emergency_assistance_requests.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )

    action = Column(String(100), nullable=False)     # e.g. "submitted_request", "login", etc.
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=_now, nullable=False)

    user = relationship("User", back_populates="activities")
    emergency_request = relationship("EmergencyAssistanceRequest", back_populates="activities")
