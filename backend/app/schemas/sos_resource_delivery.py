"""
Schemas for SOS Resource Delivery Tracking.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class SOSResourceDeliveryCreate(BaseModel):

    recommendation_id: str


class SOSResourceDeliveryUpdate(BaseModel):

    status: str

    delivery_person: Optional[str] = None
    delivery_phone: Optional[str] = None
    vehicle_number: Optional[str] = None

    dispatch_notes: Optional[str] = None

    received_by: Optional[str] = None
    delivery_notes: Optional[str] = None


class SOSResourceDeliveryResponse(BaseModel):

    id: str
    recommendation_id: str
    sos_request_id: str
    warehouse_id: str

    status: str

    delivery_person: Optional[str] = None
    delivery_phone: Optional[str] = None
    vehicle_number: Optional[str] = None

    dispatch_notes: Optional[str] = None

    received_by: Optional[str] = None
    delivery_notes: Optional[str] = None

    dispatched_at: Optional[datetime] = None
    delivered_at: Optional[datetime] = None

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)