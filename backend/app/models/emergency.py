"""
app/models/emergency.py
───────────────────────
EmergencyAssistanceRequest table.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


def _now():
    return datetime.now(timezone.utc)


class EmergencyAssistanceRequest(Base):
    __tablename__ = "emergency_assistance_requests"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    # Request details
    request_type = Column(String(50), nullable=False)   # rescue | medical | food | water | shelter
    description = Column(Text, nullable=False)
    status = Column(String(30), default="pending", nullable=False)  # pending | acknowledged | in_progress | resolved | rejected

    # Location
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    location_address = Column(String(500), nullable=True)

    # Impact
    people_affected = Column(Integer, default=1, nullable=False)
    contact_phone = Column(String(30), nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), default=_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=_now, onupdate=_now, nullable=False)
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="emergency_requests")
    activities = relationship(
        "UserActivity", back_populates="emergency_request", cascade="all, delete-orphan"
    )
