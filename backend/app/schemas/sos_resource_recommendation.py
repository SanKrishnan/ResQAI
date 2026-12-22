"""
Schemas for SOS Resource Recommendations.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class SOSResourceRecommendationResponse(BaseModel):

    id: str
    sos_request_id: str
    warehouse_id: str
    inventory_id: str

    resource_type: str
    recommended_quantity: float
    available_quantity: float

    unit: str
    distance_km: float

    status: str

    admin_notes: Optional[str] = None
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SOSResourceShortageResponse(BaseModel):

    resource_type: str
    required_quantity: float
    available_quantity: float
    shortage_quantity: float
    unit: str


class SOSResourceRecommendationResult(BaseModel):

    message: str

    recommendations: List[
        SOSResourceRecommendationResponse
    ]

    shortages: List[
        SOSResourceShortageResponse
    ]


class SOSResourceApprovalRequest(BaseModel):

    admin_notes: Optional[str] = None