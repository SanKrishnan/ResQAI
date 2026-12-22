
"""
app/models/hospital.py

Hospital and HospitalCapacity database models.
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
    CheckConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


def _now():
    return datetime.now(timezone.utc)


class Hospital(Base):
    __tablename__ = "hospitals"

    __table_args__ = (
        CheckConstraint(
            "total_beds >= 0",
            name="ck_hospital_total_beds"
        ),
        CheckConstraint(
            "available_beds >= 0 AND available_beds <= total_beds",
            name="ck_hospital_available_beds"
        ),
        CheckConstraint(
            "total_icu_beds >= 0",
            name="ck_hospital_total_icu_beds"
        ),
        CheckConstraint(
            "available_icu_beds >= 0 AND available_icu_beds <= total_icu_beds",
            name="ck_hospital_available_icu_beds"
        ),
        CheckConstraint(
            "total_icu_beds <= total_beds",
            name="ck_hospital_icu_within_total"
        ),
    )

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    name = Column(String(150), nullable=False)
    hospital_type = Column(String(50), nullable=False)
    address = Column(String(500), nullable=False)

    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    contact_person = Column(String(150), nullable=True)
    contact_phone = Column(String(30), nullable=True)

    total_beds = Column(Integer, default=0, nullable=False)
    available_beds = Column(Integer, default=0, nullable=False)

    total_icu_beds = Column(Integer, default=0, nullable=False)
    available_icu_beds = Column(Integer, default=0, nullable=False)

    incoming_patients = Column(Integer, default=0, nullable=False)

    is_active = Column(String(10), default="true", nullable=False)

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

    capacity_records = relationship(
        "HospitalCapacity",
        back_populates="hospital",
        cascade="all, delete-orphan"
    )


class HospitalCapacity(Base):
    __tablename__ = "hospital_capacity"

    __table_args__ = (
        CheckConstraint(
            "available_beds >= 0",
            name="ck_capacity_available_beds"
        ),
        CheckConstraint(
            "available_icu_beds >= 0",
            name="ck_capacity_available_icu_beds"
        ),
        CheckConstraint(
            "incoming_patients >= 0",
            name="ck_capacity_incoming_patients"
        ),
    )

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    hospital_id = Column(
        String(36),
        ForeignKey("hospitals.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    available_beds = Column(Integer, nullable=False)
    available_icu_beds = Column(Integer, nullable=False)
    incoming_patients = Column(Integer, default=0, nullable=False)

    recorded_at = Column(
        DateTime(timezone=True),
        default=_now,
        nullable=False
    )

    hospital = relationship(
        "Hospital",
        back_populates="capacity_records"
    )
