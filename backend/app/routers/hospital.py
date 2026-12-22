"""
app/routers/hospital.py

API endpoints for Hospital Capacity Monitoring.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db

from app.schemas.hospital import (
    HospitalCreate,
    HospitalResponse,
    HospitalCapacityUpdate,
    HospitalCapacityResponse,
)

from app.services import hospital_service


router = APIRouter(
    prefix="/api/hospitals",
    tags=["Hospital Capacity Monitoring"]
)


# ---------------------------------
# 1. Register Hospital
# ---------------------------------

@router.post(
    "/",
    response_model=HospitalResponse,
    status_code=status.HTTP_201_CREATED
)
def create_hospital(
    hospital_data: HospitalCreate,
    db: Session = Depends(get_db)
):
    try:
        return hospital_service.register_hospital(
            db,
            hospital_data
        )

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


# ---------------------------------
# 2. Get All Hospitals
# ---------------------------------

@router.get(
    "/",
    response_model=list[HospitalResponse]
)
def list_hospitals(
    db: Session = Depends(get_db)
):
    return hospital_service.get_all_hospitals(db)


# ---------------------------------
# 3. Get Available Hospitals
# ---------------------------------

@router.get(
    "/available",
    response_model=list[HospitalResponse]
)
def list_available_hospitals(
    db: Session = Depends(get_db)
):
    return hospital_service.get_available_hospitals(db)


# ---------------------------------
# 4. Get Hospital Details
# ---------------------------------

@router.get(
    "/{hospital_id}",
    response_model=HospitalResponse
)
def get_hospital_details(
    hospital_id: str,
    db: Session = Depends(get_db)
):
    hospital = hospital_service.get_hospital(
        db,
        hospital_id
    )

    if not hospital:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hospital not found."
        )

    return hospital


# ---------------------------------
# 5. Update Hospital Capacity
# ---------------------------------

@router.patch(
    "/{hospital_id}/capacity",
    response_model=HospitalResponse
)
def update_capacity(
    hospital_id: str,
    capacity_data: HospitalCapacityUpdate,
    db: Session = Depends(get_db)
):
    try:
        hospital = hospital_service.update_hospital_capacity(
            db,
            hospital_id,
            capacity_data
        )

        if not hospital:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Hospital not found."
            )

        return hospital

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


# ---------------------------------
# 6. Get Hospital Capacity History
# ---------------------------------

@router.get(
    "/{hospital_id}/capacity-history",
    response_model=list[HospitalCapacityResponse]
)
def get_capacity_history(
    hospital_id: str,
    db: Session = Depends(get_db)
):
    history = hospital_service.get_hospital_capacity_history(
        db,
        hospital_id
    )

    if history is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hospital not found."
        )

    return history
