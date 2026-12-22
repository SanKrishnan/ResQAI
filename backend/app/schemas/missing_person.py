"""
Pydantic schemas for Missing Person Management.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict


# 1. Missing Person Registration
class MissingPersonCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    age: Optional[int] = Field(None, ge=0)
    gender: Optional[str] = None

    physical_description: Optional[str] = None
    identifying_marks: Optional[str] = None

    last_seen_location: str = Field(..., min_length=3, max_length=500)
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)
    last_seen_at: Optional[datetime] = None

    contact_person: Optional[str] = None
    contact_phone: Optional[str] = None


# 2. Missing Person Response
class MissingPersonResponse(BaseModel):
    id: str
    full_name: str
    age: Optional[int]
    gender: Optional[str]
    physical_description: Optional[str]
    identifying_marks: Optional[str]
    last_seen_location: str
    latitude: Optional[float]
    longitude: Optional[float]
    last_seen_at: Optional[datetime]
    contact_person: Optional[str]
    contact_phone: Optional[str]
    status: str
    registered_by_user_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# 3. Survivor Registration
class SurvivorCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    estimated_age: Optional[int] = Field(None, ge=0)
    gender: Optional[str] = None

    physical_description: Optional[str] = None
    identifying_marks: Optional[str] = None

    found_location: str = Field(..., min_length=3, max_length=500)
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)

    hospital_name: Optional[str] = None


# 4. Survivor Response
class SurvivorResponse(BaseModel):
    id: str
    full_name: str
    estimated_age: Optional[int]
    gender: Optional[str]
    physical_description: Optional[str]
    identifying_marks: Optional[str]
    found_location: str
    latitude: Optional[float]
    longitude: Optional[float]
    hospital_name: Optional[str]
    status: str
    registered_by_user_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# 5. Person Match Creation
class PersonMatchCreate(BaseModel):
    missing_person_id: str
    survivor_id: str
    confidence_score: float = Field(..., ge=0, le=100)
    notes: Optional[str] = None


# 6. Person Match Response
class PersonMatchResponse(BaseModel):
    id: str
    missing_person_id: str
    survivor_id: str
    confidence_score: float
    match_status: str
    notes: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# 7. Match Status Update
class MatchStatusUpdate(BaseModel):
    match_status: str = Field(..., pattern="^(confirmed|rejected)$")
    notes: Optional[str] = None