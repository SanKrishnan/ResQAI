"""
Models for Missing Person Management.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    CheckConstraint,
    UniqueConstraint,
)

from app.database import Base


def _now():
    return datetime.now(timezone.utc)


class MissingPerson(Base):
    __tablename__ = "missing_persons"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    full_name = Column(String(150), nullable=False)
    age = Column(Integer, nullable=True)
    gender = Column(String(30), nullable=True)

    physical_description = Column(Text, nullable=True)
    identifying_marks = Column(Text, nullable=True)

    last_seen_location = Column(String(500), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    last_seen_at = Column(DateTime(timezone=True), nullable=True)

    contact_person = Column(String(150), nullable=True)
    contact_phone = Column(String(30), nullable=True)

    # missing | found | reunited | closed
    status = Column(
        String(30),
        default="missing",
        nullable=False
    )

    registered_by_user_id = Column(
        String(36),
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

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

    __table_args__ = (
        CheckConstraint(
            "age IS NULL OR age >= 0",
            name="check_missing_person_age"
        ),
        CheckConstraint(
            "status IN ('missing', 'found', 'reunited', 'closed')",
            name="check_missing_person_status"
        ),
    )


class SurvivorRecord(Base):
    __tablename__ = "survivor_records"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    full_name = Column(String(150), nullable=False)
    estimated_age = Column(Integer, nullable=True)
    gender = Column(String(30), nullable=True)

    physical_description = Column(Text, nullable=True)
    identifying_marks = Column(Text, nullable=True)

    found_location = Column(String(500), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    hospital_name = Column(String(200), nullable=True)

    # identified | verified | reunited
    status = Column(
        String(30),
        default="identified",
        nullable=False
    )

    registered_by_user_id = Column(
        String(36),
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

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

    __table_args__ = (
        CheckConstraint(
            "estimated_age IS NULL OR estimated_age >= 0",
            name="check_survivor_age"
        ),
        CheckConstraint(
            "status IN ('identified', 'verified', 'reunited')",
            name="check_survivor_status"
        ),
    )


class PersonMatchRecord(Base):
    __tablename__ = "person_match_records"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    missing_person_id = Column(
        String(36),
        ForeignKey("missing_persons.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    survivor_id = Column(
        String(36),
        ForeignKey("survivor_records.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    confidence_score = Column(Float, nullable=False)

    # pending | confirmed | rejected
    match_status = Column(
        String(30),
        default="pending",
        nullable=False
    )

    notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=_now,
        nullable=False
    )

    __table_args__ = (
        CheckConstraint(
            "confidence_score >= 0 AND confidence_score <= 100",
            name="check_match_confidence_score"
        ),
        CheckConstraint(
            "match_status IN ('pending', 'confirmed', 'rejected')",
            name="check_person_match_status"
        ),
        UniqueConstraint(
            "missing_person_id",
            "survivor_id",
            name="unique_person_match"
        ),
    )