"""
Volunteer Skill Matching API Router.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user

from app.schemas.volunteer import (
    VolunteerCreate,
    VolunteerResponse,
    VolunteerAvailabilityUpdate,
    VolunteerAssignmentCreate,
    VolunteerAssignmentResponse,
    VolunteerAssignmentStatusUpdate,
)

from app.services import volunteer_service


router = APIRouter(
    prefix="/api/volunteers",
    tags=["Volunteer Skill Matching"]
)


# 1. Register Volunteer
@router.post("/", response_model=VolunteerResponse)
def register_volunteer(
    data: VolunteerCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return volunteer_service.register_volunteer(
        db, data, current_user.id
    )


# 2. Get All Volunteers
@router.get("/", response_model=list[VolunteerResponse])
def get_all_volunteers(db: Session = Depends(get_db)):
    return volunteer_service.get_all_volunteers(db)


# 3. Get Volunteer by ID
@router.get("/{volunteer_id}", response_model=VolunteerResponse)
def get_volunteer(
    volunteer_id: str,
    db: Session = Depends(get_db)
):
    return volunteer_service.get_volunteer(db, volunteer_id)


# 4. Update Volunteer Availability
@router.patch("/{volunteer_id}/availability", response_model=VolunteerResponse)
def update_availability(
    volunteer_id: str,
    data: VolunteerAvailabilityUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return volunteer_service.update_volunteer_availability(
        db,
        volunteer_id,
        data.availability_status
    )


# 5. Find Matching Volunteers
@router.get("/match/{emergency_request_id}")
def find_matching_volunteers(
    emergency_request_id: str,
    required_skill: str = Query(None),
    radius_km: float = Query(50, gt=0, le=500),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    matches = volunteer_service.find_matching_volunteers(
        db,
        emergency_request_id,
        required_skill,
        radius_km
    )

    return [
        {
            "volunteer": VolunteerResponse.model_validate(
                item["volunteer"]
            ),
            "distance_km": item["distance_km"]
        }
        for item in matches
    ]


# 6. Assign Volunteer to Emergency
@router.post("/assignments/", response_model=VolunteerAssignmentResponse)
def create_assignment(
    data: VolunteerAssignmentCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return volunteer_service.create_volunteer_assignment(
        db,
        data,
        current_user.id
    )


# 7. Get All Assignments
@router.get("/assignments/", response_model=list[VolunteerAssignmentResponse])
def get_all_assignments(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return volunteer_service.get_all_assignments(db)


# 8. Update Assignment Status
@router.patch("/assignments/{assignment_id}/status",
              response_model=VolunteerAssignmentResponse)
def update_assignment_status(
    assignment_id: str,
    data: VolunteerAssignmentStatusUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return volunteer_service.update_assignment_status(
        db,
        assignment_id,
        data.status
    )