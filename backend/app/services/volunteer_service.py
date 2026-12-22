"""
Volunteer Management Service.
Handles volunteer registration, matching and task assignments.
"""

import math

from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.volunteer import Volunteer, VolunteerAssignment
from app.models.user import User
from app.models.emergency import EmergencyAssistanceRequest


# ==================================================
# CALCULATE DISTANCE BETWEEN TWO LOCATIONS
# ==================================================

def calculate_distance(lat1, lon1, lat2, lon2):

    earth_radius = 6371

    lat1 = math.radians(lat1)
    lat2 = math.radians(lat2)

    difference_lat = math.radians(lat2 - lat1)
    difference_lon = math.radians(lon2 - lon1)

    a = (
        math.sin(difference_lat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(difference_lon / 2) ** 2
    )

    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return earth_radius * c


# ==================================================
# 1. REGISTER VOLUNTEER
# ==================================================

def register_volunteer(db: Session, data, user_id: str):

    # Check whether authenticated user exists
    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Check existing volunteer profile
    existing = db.query(Volunteer).filter(
        Volunteer.user_id == user_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Volunteer profile already exists"
        )

    # Validate personal information
    full_name = data.full_name.strip()
    phone = data.phone.strip()
    email = data.email.strip().lower()

    if len(full_name) < 3:
        raise HTTPException(
            status_code=400,
            detail="Full name must contain at least 3 characters"
        )

    if not phone.isdigit() or len(phone) != 10:
        raise HTTPException(
            status_code=400,
            detail="Enter a valid 10-digit phone number"
        )

    if not email:
        raise HTTPException(
            status_code=400,
            detail="Email address is required"
        )

    # Normalize skills
    skills = [
        skill.strip().lower()
        for skill in data.skills
        if skill.strip()
    ]

    if not skills:
        raise HTTPException(
            status_code=400,
            detail="At least one volunteer skill is required"
        )

    # Create volunteer profile
    volunteer = Volunteer(
        user_id=user_id,

        # Personal information
        full_name=full_name,
        phone=phone,
        email=email,

        # Skills and experience
        skills=skills,
        experience_years=data.experience_years,

        # Location
        latitude=data.latitude,
        longitude=data.longitude,
        location_address=data.location_address,

        # Default availability
        availability_status="available"
    )

    try:
        db.add(volunteer)
        db.commit()
        db.refresh(volunteer)

        return volunteer

    except Exception:
        db.rollback()
        raise


# ==================================================
# 2. GET ALL VOLUNTEERS
# ==================================================

def get_all_volunteers(db: Session):

    return db.query(Volunteer).all()


# ==================================================
# 3. GET VOLUNTEER BY ID
# ==================================================

def get_volunteer(db: Session, volunteer_id: str):

    volunteer = db.query(Volunteer).filter(
        Volunteer.id == volunteer_id
    ).first()

    if not volunteer:
        raise HTTPException(
            status_code=404,
            detail="Volunteer not found"
        )

    return volunteer


# ==================================================
# 4. UPDATE VOLUNTEER AVAILABILITY
# ==================================================

def update_volunteer_availability(db: Session, volunteer_id, status):

    volunteer = get_volunteer(db, volunteer_id)

    volunteer.availability_status = status

    try:
        db.commit()
        db.refresh(volunteer)

        return volunteer

    except Exception:
        db.rollback()
        raise


# ==================================================
# 5. FIND VOLUNTEERS BY SKILL AND LOCATION
# ==================================================

def find_matching_volunteers(
    db: Session,
    emergency_request_id: str,
    required_skill: str = None,
    radius_km: float = 50
):

    emergency = db.query(EmergencyAssistanceRequest).filter(
        EmergencyAssistanceRequest.id == emergency_request_id
    ).first()

    if not emergency:
        raise HTTPException(
            status_code=404,
            detail="Emergency request not found"
        )

    if emergency.latitude is None or emergency.longitude is None:
        raise HTTPException(
            status_code=400,
            detail="Emergency location coordinates are unavailable"
        )

    volunteers = db.query(Volunteer).filter(
        Volunteer.availability_status == "available"
    ).all()

    matches = []

    for volunteer in volunteers:

        # Check required skill
        if required_skill:

            volunteer_skills = [
                skill.lower() for skill in volunteer.skills
            ]

            if required_skill.lower() not in volunteer_skills:
                continue

        # Check volunteer coordinates
        if volunteer.latitude is None or volunteer.longitude is None:
            continue

        # Calculate geographical distance
        distance = calculate_distance(
            emergency.latitude,
            emergency.longitude,
            volunteer.latitude,
            volunteer.longitude
        )

        if distance <= radius_km:

            matches.append({
                "volunteer": volunteer,
                "distance_km": round(distance, 2)
            })

    # Sort nearest volunteers first
    matches.sort(
        key=lambda item: item["distance_km"]
    )

    return matches


# ==================================================
# 6. ASSIGN VOLUNTEER TO EMERGENCY
# ==================================================

def create_volunteer_assignment(
    db: Session,
    data,
    assigned_by_user_id=None
):

    volunteer = get_volunteer(
        db,
        data.volunteer_id
    )

    emergency = db.query(EmergencyAssistanceRequest).filter(
        EmergencyAssistanceRequest.id == data.emergency_request_id
    ).first()

    if not emergency:
        raise HTTPException(
            status_code=404,
            detail="Emergency request not found"
        )

    if volunteer.availability_status != "available":
        raise HTTPException(
            status_code=400,
            detail="Volunteer is not available"
        )

    if emergency.status in ["resolved", "rejected"]:
        raise HTTPException(
            status_code=400,
            detail="Emergency request is already closed"
        )

    # Validate required skill
    if data.required_skill:

        skills = [
            skill.lower() for skill in volunteer.skills
        ]

        if data.required_skill.lower() not in skills:
            raise HTTPException(
                status_code=400,
                detail="Volunteer does not have the required skill"
            )

    # Check duplicate assignment
    existing = db.query(VolunteerAssignment).filter(
        VolunteerAssignment.volunteer_id == data.volunteer_id,
        VolunteerAssignment.emergency_request_id == data.emergency_request_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Volunteer is already assigned to this request"
        )

    assignment = VolunteerAssignment(
        volunteer_id=data.volunteer_id,
        emergency_request_id=data.emergency_request_id,
        assigned_by_user_id=assigned_by_user_id,
        task_description=data.task_description,
        required_skill=data.required_skill,
        status="assigned"
    )

    try:
        db.add(assignment)

        volunteer.availability_status = "busy"

        db.commit()
        db.refresh(assignment)

        return assignment

    except Exception:
        db.rollback()
        raise


# ==================================================
# 7. GET ALL ASSIGNMENTS
# ==================================================

def get_all_assignments(db: Session):

    return db.query(VolunteerAssignment).all()


# ==================================================
# 8. UPDATE ASSIGNMENT STATUS
# ==================================================

def update_assignment_status(db: Session, assignment_id, status):

    assignment = db.query(VolunteerAssignment).filter(
        VolunteerAssignment.id == assignment_id
    ).first()

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found"
        )

    assignment.status = status

    if status in ["completed", "cancelled"]:

        assignment.volunteer.availability_status = "available"

        if status == "completed":

            from datetime import datetime, timezone

            assignment.completed_at = datetime.now(timezone.utc)

    elif status in ["accepted", "in_progress"]:

        assignment.volunteer.availability_status = "busy"

    try:
        db.commit()
        db.refresh(assignment)

        return assignment

    except Exception:
        db.rollback()
        raise