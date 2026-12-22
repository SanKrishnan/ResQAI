from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, Field, ConfigDict


# Volunteer Registration
class VolunteerCreate(BaseModel):
    full_name: str = Field(..., min_length=3, max_length=100)

    phone: str = Field(
        ...,
        pattern=r"^[0-9]{10}$"
    )

    email: str = Field(
        ...,
        pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
    )

    skills: List[str] = Field(..., min_length=1)

    experience_years: int = Field(default=0, ge=0)

    latitude: Optional[float] = None
    longitude: Optional[float] = None

    location_address: Optional[str] = None


# Volunteer Response
class VolunteerResponse(BaseModel):
    id: str
    user_id: str

    full_name: str
    phone: str
    email: str

    skills: List[str]
    experience_years: int

    latitude: Optional[float] = None
    longitude: Optional[float] = None

    location_address: Optional[str] = None
    availability_status: str

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Update Availability
class VolunteerAvailabilityUpdate(BaseModel):
    availability_status: str = Field(
        ...,
        pattern="^(available|unavailable|busy)$"
    )


# Task Assignment
class VolunteerAssignmentCreate(BaseModel):
    volunteer_id: str
    emergency_request_id: str
    task_description: str = Field(..., min_length=5)
    required_skill: Optional[str] = None


# Assignment Response
class VolunteerAssignmentResponse(BaseModel):
    id: str
    volunteer_id: str
    emergency_request_id: str
    task_description: str
    required_skill: Optional[str] = None
    status: str
    assigned_at: datetime
    completed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# Update Assignment Status
class VolunteerAssignmentStatusUpdate(BaseModel):
    status: str = Field(
        ...,
        pattern="^(accepted|in_progress|completed|cancelled)$"
    )