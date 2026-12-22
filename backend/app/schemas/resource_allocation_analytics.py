
"""
Response schemas for disaster resource-demand analytics.
"""

from typing import List, Optional

from pydantic import BaseModel


class ResourceMetric(BaseModel):
    required: float
    supplied: float
    shortage: float
    fulfilment_percent: float
    unit: str


class AllocationStatusSummary(BaseModel):
    not_supplied: int
    partially_supplied: int
    fully_supplied: int


class ResourceAllocationAnalyticsSummary(BaseModel):
    total_events: int
    allocation_status: AllocationStatusSummary

    food: ResourceMetric
    water: ResourceMetric
    medical: ResourceMetric


class WarehouseDemandAnalytics(BaseModel):
    warehouse_id: Optional[str] = None
    warehouse_city: Optional[str] = None
    total_events: int

    food_required: float
    food_supplied: float
    food_shortage: float

    water_required: float
    water_supplied: float
    water_shortage: float

    medical_required: float
    medical_supplied: float
    medical_shortage: float


class DisasterEventAnalytics(BaseModel):
    event_id: str
    event_name: Optional[str] = None
    event_type: Optional[str] = None
    magnitude: Optional[float] = None
    event_date: Optional[str] = None

    latitude: Optional[float] = None
    longitude: Optional[float] = None

    nearest_warehouse_id: Optional[str] = None
    nearest_warehouse_city: Optional[str] = None
    nearest_distance_km: Optional[float] = None

    food_kits_required: float
    food_supplied: float
    food_shortage: float

    water_litres_required: float
    water_supplied: float
    water_shortage: float

    medical_kits_required: float
    medical_supplied: float
    medical_shortage: float

    allocation_status: Optional[str] = None


class DisasterEventAnalyticsList(BaseModel):
    total: int
    events: List[DisasterEventAnalytics]
