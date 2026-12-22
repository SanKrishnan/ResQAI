
"""
app/schemas/hospital.py

Pydantic schemas for Hospital Management.
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class HospitalCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    hospital_type: str = Field(..., max_length=50)
    address: str = Field(..., max_length=500)

    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)

    contact_person: Optional[str] = None
    contact_phone: Optional[str] = None

    total_beds: int = Field(..., ge=0)
    available_beds: int = Field(..., ge=0)

    total_icu_beds: int = Field(..., ge=0)
    available_icu_beds: int = Field(..., ge=0)

    incoming_patients: int = Field(default=0, ge=0)


class HospitalResponse(BaseModel):
    id: str
    name: str
    hospital_type: str
    address: str

    latitude: float
    longitude: float

    contact_person: Optional[str] = None
    contact_phone: Optional[str] = None

    total_beds: int
    available_beds: int

    total_icu_beds: int
    available_icu_beds: int

    incoming_patients: int
    is_active: str

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class HospitalCapacityUpdate(BaseModel):
    available_beds: int = Field(..., ge=0)
    available_icu_beds: int = Field(..., ge=0)
    incoming_patients: int = Field(default=0, ge=0)


class HospitalCapacityResponse(BaseModel):
    id: str
    hospital_id: str

    available_beds: int
    available_icu_beds: int
    incoming_patients: int

    recorded_at: datetime

    class Config:
        from_attributes = True
