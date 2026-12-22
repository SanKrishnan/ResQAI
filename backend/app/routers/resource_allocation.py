
"""
Resource Allocation API endpoints.
Includes live allocations and historical dataset analytics.
"""

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.models.resource_allocation import ResourceAllocation

from app.schemas.resource_allocation import (
    ResourceAllocationCreate,
    ResourceAllocationResponse,
    AllocationResultResponse,
)

from app.schemas.resource_allocation_analytics import (
    ResourceAllocationAnalyticsSummary,
    WarehouseDemandAnalytics,
    DisasterEventAnalyticsList,
)

from app.services.resource_allocation_service import allocate_resource

from app.services.resource_allocation_analytics_service import (
    get_resource_allocation_summary,
    get_warehouse_demand_analytics,
    get_disaster_event_analytics,
)


router = APIRouter(
    prefix="/api/resource-allocations",
    tags=["Resource Allocation"],
)


# =========================================================
# EXISTING LIVE RESOURCE ALLOCATION ENDPOINTS
# =========================================================

# 1. Allocate resources to an emergency request
@router.post(
    "/",
    response_model=AllocationResultResponse
)
def create_resource_allocation(
    data: ResourceAllocationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return allocate_resource(db, data)

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )


# 2. View all resource allocations
@router.get(
    "/",
    response_model=List[ResourceAllocationResponse]
)
def get_all_allocations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(ResourceAllocation)
        .order_by(ResourceAllocation.created_at.desc())
        .all()
    )


# 3. View allocations for a particular emergency request
@router.get(
    "/request/{emergency_request_id}",
    response_model=List[ResourceAllocationResponse]
)
def get_request_allocations(
    emergency_request_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(ResourceAllocation)
        .filter(
            ResourceAllocation.emergency_request_id
            == emergency_request_id
        )
        .order_by(ResourceAllocation.created_at.desc())
        .all()
    )


# =========================================================
# HISTORICAL DATASET RESOURCE ANALYTICS ENDPOINTS
# =========================================================

# 4. Overall resource demand summary
@router.get(
    "/analytics/summary",
    response_model=ResourceAllocationAnalyticsSummary
)
def get_analytics_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_resource_allocation_summary(db)


# 5. Warehouse-wise resource demand
@router.get(
    "/analytics/warehouses",
    response_model=List[WarehouseDemandAnalytics]
)
def get_warehouse_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_warehouse_demand_analytics(db)


# 6. Disaster-wise resource demand
@router.get(
    "/analytics/events",
    response_model=DisasterEventAnalyticsList
)
def get_event_analytics(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    warehouse_id: Optional[str] = None,
    allocation_status: Optional[str] = None,
    event_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_disaster_event_analytics(
        db=db,
        skip=skip,
        limit=limit,
        warehouse_id=warehouse_id,
        allocation_status=allocation_status,
        event_type=event_type,
    )
