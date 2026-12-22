
from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, Field, ConfigDict


# Warehouse registration
class WarehouseCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    address: str = Field(..., min_length=3, max_length=500)

    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)

    warehouse_code: Optional[str] = Field(default=None, max_length=20)
    dataset_event_count: int = Field(default=0, ge=0)

    contact_person: Optional[str] = None
    contact_phone: Optional[str] = None


# Warehouse response
class WarehouseResponse(BaseModel):
    id: str
    warehouse_code: Optional[str] = None
    name: str
    address: str
    latitude: float
    longitude: float
    dataset_event_count: int = 0
    contact_person: Optional[str]
    contact_phone: Optional[str]
    is_active: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Inventory creation
class InventoryCreate(BaseModel):
    resource_type: str = Field(..., min_length=2, max_length=50)
    quantity: float = Field(..., ge=0)
    unit: str = Field(..., min_length=1, max_length=30)


# Inventory response
class InventoryResponse(BaseModel):
    id: str
    warehouse_id: str
    resource_type: str
    quantity: float
    unit: str
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Warehouse with inventory
class WarehouseDetailResponse(WarehouseResponse):
    inventory: List[InventoryResponse] = Field(default_factory=list)
