"""
app/schemas/emergency.py
────────────────────────
Pydantic models for EmergencyAssistanceRequests.
"""

from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, Field

RequestType = Literal["rescue", "medical", "food", "water", "shelter"]
RequestStatus = Literal["pending", "acknowledged", "in_progress", "resolved", "rejected"]


class EmergencyRequestCreate(BaseModel):
    request_type: RequestType = Field(..., example="rescue")
    description: str = Field(..., min_length=10, max_length=2000, example="Flash flood has trapped 5 people on a rooftop.")
    latitude: Optional[float] = Field(None, ge=-90, le=90, example=37.7749)
    longitude: Optional[float] = Field(None, ge=-180, le=180, example=-122.4194)
    location_address: Optional[str] = Field(None, max_length=500, example="123 Main St, Springfield")
    people_affected: int = Field(1, ge=1, le=100000, example=5)
    contact_phone: Optional[str] = Field(None, max_length=30, example="+1-555-000-1111")


class EmergencyRequestResponse(BaseModel):
    id: str
    user_id: str
    request_type: str
    description: str
    status: str
    latitude: Optional[float]
    longitude: Optional[float]
    location_address: Optional[str]
    people_affected: int
    contact_phone: Optional[str]
    created_at: datetime
    updated_at: datetime
    acknowledged_at: Optional[datetime]
    resolved_at: Optional[datetime]

    model_config = {"from_attributes": True}


class EmergencyRequestListResponse(BaseModel):
    total: int
    requests: List[EmergencyRequestResponse]
