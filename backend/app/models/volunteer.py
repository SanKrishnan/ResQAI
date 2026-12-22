"""
Volunteer Management Models.
Stores volunteer profiles and emergency task assignments.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    String,
    Integer,
    Float,
    DateTime,
    ForeignKey,
    Text,
    JSON,
    CheckConstraint,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


def _now():
    return datetime.now(timezone.utc)


# ==================================================
# VOLUNTEER MODEL
# ==================================================

class Volunteer(Base):
    __tablename__ = "volunteers"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    user_id = Column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True
    )

    # Personal Information
    full_name = Column(
        String(100),
        nullable=False,
        default=""
    )

    phone = Column(
        String(20),
        nullable=False,
        default=""
    )

    email = Column(
        String(255),
        nullable=False,
        default=""
    )

    # Skills and Experience
    skills = Column(
        JSON,
        nullable=False,
        default=list
    )

    experience_years = Column(
        Integer,
        default=0,
        nullable=False
    )

    # Location Information
    latitude = Column(Float, nullable=True)

    longitude = Column(Float, nullable=True)

    location_address = Column(
        String(500),
        nullable=True
    )

    # Availability
    availability_status = Column(
        String(30),
        default="available",
        nullable=False
    )

    # Timestamps
    created_at = Column(
        DateTime(timezone=True),
        default=_now,
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        default=_now,
        onupdate=_now,
        nullable=False
    )

    # Relationships
    user = relationship("User")

    assignments = relationship(
        "VolunteerAssignment",
        back_populates="volunteer"
    )

    # Constraints
    __table_args__ = (
        CheckConstraint(
            "experience_years >= 0",
            name="check_volunteer_experience"
        ),

        CheckConstraint(
            "availability_status IN "
            "('available', 'unavailable', 'busy')",
            name="check_volunteer_availability"
        ),
    )


# ==================================================
# VOLUNTEER ASSIGNMENT MODEL
# ==================================================

class VolunteerAssignment(Base):
    __tablename__ = "volunteer_assignments"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    volunteer_id = Column(
        String(36),
        ForeignKey("volunteers.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    emergency_request_id = Column(
        String(36),
        ForeignKey(
            "emergency_assistance_requests.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )

    assigned_by_user_id = Column(
        String(36),
        ForeignKey("users.id"),
        nullable=True
    )

    task_description = Column(
        Text,
        nullable=False
    )

    required_skill = Column(
        String(100),
        nullable=True
    )

    status = Column(
        String(30),
        default="assigned",
        nullable=False
    )

    assigned_at = Column(
        DateTime(timezone=True),
        default=_now,
        nullable=False
    )

    completed_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    # Relationships
    volunteer = relationship(
        "Volunteer",
        back_populates="assignments"
    )

    emergency_request = relationship(
        "EmergencyAssistanceRequest"
    )

    assigned_by = relationship(
        "User",
        foreign_keys=[assigned_by_user_id]
    )

    # Constraints
    __table_args__ = (
        UniqueConstraint(
            "volunteer_id",
            "emergency_request_id",
            name="unique_volunteer_emergency_assignment"
        ),

        CheckConstraint(
            "status IN "
            "('assigned', 'accepted', 'in_progress', "
            "'completed', 'cancelled')",
            name="check_volunteer_assignment_status"
        ),
    )