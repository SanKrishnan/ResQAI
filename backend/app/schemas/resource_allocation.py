"""
Schemas for Resource Allocation.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict


class ResourceAllocationCreate(BaseModel):
    emergency_request_id: str
    warehouse_id: str

    resource_type: str = Field(
        ..., min_length=2, max_length=50
    )

    quantity: float = Field(
        ..., gt=0
    )

    notes: Optional[str] = None


class ResourceAllocationResponse(BaseModel):
    id: str
    emergency_request_id: str
    warehouse_id: str
    inventory_id: str
    resource_type: str
    quantity: float
    unit: str
    status: str
    notes: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ResourceShortageResponse(BaseModel):
    resource_type: str
    requested_quantity: float
    available_quantity: float
    shortage_quantity: float


class AllocationResultResponse(BaseModel):
    message: str
    allocation: Optional[ResourceAllocationResponse] = None
    shortage: Optional[ResourceShortageResponse] = None