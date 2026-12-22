"""
app/services/hospital_service.py

Business logic for Hospital Capacity Monitoring.
"""

from sqlalchemy.orm import Session

from app.models.hospital import Hospital, HospitalCapacity
from app.schemas.hospital import (
    HospitalCreate,
    HospitalCapacityUpdate,
)


def register_hospital(db: Session, hospital_data: HospitalCreate):
    """Register a new hospital."""

    if hospital_data.available_beds > hospital_data.total_beds:
        raise ValueError(
            "Available beds cannot exceed total beds."
        )

    if hospital_data.total_icu_beds > hospital_data.total_beds:
        raise ValueError(
            "Total ICU beds cannot exceed total hospital beds."
        )

    if hospital_data.available_icu_beds > hospital_data.total_icu_beds:
        raise ValueError(
            "Available ICU beds cannot exceed total ICU beds."
        )

    if hospital_data.incoming_patients < 0:
        raise ValueError(
            "Incoming patients cannot be negative."
        )

    hospital = Hospital(
        **hospital_data.model_dump()
    )

    db.add(hospital)
    db.flush()

    # Record initial hospital capacity.
    capacity_record = HospitalCapacity(
        hospital_id=hospital.id,
        available_beds=hospital.available_beds,
        available_icu_beds=hospital.available_icu_beds,
        incoming_patients=hospital.incoming_patients,
    )

    db.add(capacity_record)
    db.commit()
    db.refresh(hospital)

    return hospital


def get_all_hospitals(db: Session):
    """Return all active hospitals."""

    return (
        db.query(Hospital)
        .filter(Hospital.is_active == "true")
        .order_by(Hospital.name.asc())
        .all()
    )


def get_hospital(db: Session, hospital_id: str):
    """Get hospital details using hospital ID."""

    return (
        db.query(Hospital)
        .filter(Hospital.id == hospital_id)
        .first()
    )


def update_hospital_capacity(
    db: Session,
    hospital_id: str,
    capacity_data: HospitalCapacityUpdate,
):
    """Update hospital capacity and record its history."""

    hospital = (
        db.query(Hospital)
        .filter(Hospital.id == hospital_id)
        .with_for_update()
        .first()
    )

    if not hospital:
        return None

    if capacity_data.available_beds > hospital.total_beds:
        raise ValueError(
            "Available beds cannot exceed total beds."
        )

    if capacity_data.available_icu_beds > hospital.total_icu_beds:
        raise ValueError(
            "Available ICU beds cannot exceed total ICU beds."
        )

    if capacity_data.incoming_patients < 0:
        raise ValueError(
            "Incoming patients cannot be negative."
        )

    # Update current capacity.
    hospital.available_beds = capacity_data.available_beds
    hospital.available_icu_beds = capacity_data.available_icu_beds
    hospital.incoming_patients = capacity_data.incoming_patients

    # Save capacity history.
    capacity_record = HospitalCapacity(
        hospital_id=hospital.id,
        available_beds=capacity_data.available_beds,
        available_icu_beds=capacity_data.available_icu_beds,
        incoming_patients=capacity_data.incoming_patients,
    )

    db.add(capacity_record)
    db.commit()
    db.refresh(hospital)

    return hospital


def get_hospital_capacity_history(
    db: Session,
    hospital_id: str,
):
    """Get historical capacity records for a hospital."""

    hospital = get_hospital(db, hospital_id)

    if not hospital:
        return None

    return (
        db.query(HospitalCapacity)
        .filter(HospitalCapacity.hospital_id == hospital_id)
        .order_by(HospitalCapacity.recorded_at.desc())
        .all()
    )


def get_available_hospitals(db: Session):
    """Find active hospitals with available general or ICU beds."""

    return (
        db.query(Hospital)
        .filter(
            Hospital.is_active == "true",
            (
                (Hospital.available_beds > 0)
                | (Hospital.available_icu_beds > 0)
            ),
        )
        .order_by(
            Hospital.available_beds.desc(),
            Hospital.available_icu_beds.desc(),
        )
        .all()
    )
