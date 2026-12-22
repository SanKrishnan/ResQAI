"""
Pydantic schemas for public SOS requests.
"""

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field


EmergencyType = Literal[
    "flood",
    "fire",
    "earthquake",
    "cyclone",
    "medical",
    "landslide",
    "other",
]


class SOSCreate(BaseModel):
    # Client-generated ID for duplicate prevention during offline sync
    # Optional temporarily to maintain compatibility with existing frontend
    client_request_id: Optional[str] = Field(
        None,
        min_length=36,
        max_length=36
    )

    # Citizen information
    citizen_name: str = Field(..., min_length=2, max_length=150)
    contact_phone: str = Field(..., min_length=7, max_length=30)

    # Emergency information
    emergency_type: EmergencyType
    description: str = Field(..., min_length=10, max_length=2000)

    # Location information
    location_address: str = Field(..., min_length=3, max_length=500)

    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)

    # Impact information
    people_affected: int = Field(1, ge=1, le=100000)


class SOSResponse(BaseModel):
    id: str
    client_request_id: Optional[str] = None

    citizen_name: str
    contact_phone: str
    emergency_type: str
    description: str
    location_address: str

    latitude: Optional[float]
    longitude: Optional[float]

    people_affected: int
    status: str

    created_at: datetime
    accepted_at: Optional[datetime]
    resolved_at: Optional[datetime]

    model_config = {"from_attributes": True}


class SOSListResponse(BaseModel):
    total: int
    requests: list[SOSResponse]


class SOSStatusUpdate(BaseModel):
    status: Literal["accepted", "rejected"]


class SOSPredictionResponse(BaseModel):
    id: str
    sos_request_id: str

    severity: str
    severity_score: int
    escalation_risk: str

    estimated_response_time_minutes: int

    food_kits_required: float
    water_litres_required: float
    medical_kits_required: float

    risk_factors: Optional[list[str]] = None
    recommended_actions: Optional[list[str]] = None

    prediction_basis: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}