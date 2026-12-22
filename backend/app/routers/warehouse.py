"""
Warehouse Management API endpoints.
"""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.warehouse import (
    WarehouseCreate,
    WarehouseResponse,
    WarehouseDetailResponse,
    InventoryCreate,
    InventoryResponse,
)
from app.services.warehouse_service import (
    create_warehouse,
    get_all_warehouses,
    get_warehouse_by_id,
    add_or_update_inventory,
    get_warehouse_inventory,
    find_nearest_warehouse,
)

router = APIRouter(
    prefix="/api/warehouses",
    tags=["Warehouse Management"],
)


# 1. Register a warehouse
@router.post("/", response_model=WarehouseResponse, status_code=201)
def register_warehouse(
    data: WarehouseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_warehouse(db, data)


# 2. View all warehouses
@router.get("/", response_model=List[WarehouseResponse])
def list_warehouses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_all_warehouses(db)


# 3. Find nearest warehouse
# Keep this route before /{warehouse_id}
@router.get("/nearest")
def nearest_warehouse(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = find_nearest_warehouse(db, latitude, longitude)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="No active warehouses found.",
        )

    return result


# 4. View a particular warehouse
@router.get("/{warehouse_id}", response_model=WarehouseDetailResponse)
def view_warehouse(
    warehouse_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    warehouse = get_warehouse_by_id(db, warehouse_id)

    if warehouse is None:
        raise HTTPException(
            status_code=404,
            detail="Warehouse not found.",
        )

    return warehouse


# 5. Add or update inventory
@router.post(
    "/{warehouse_id}/inventory",
    response_model=InventoryResponse,
)
def update_inventory(
    warehouse_id: str,
    data: InventoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    inventory = add_or_update_inventory(db, warehouse_id, data)

    if inventory is None:
        raise HTTPException(
            status_code=404,
            detail="Warehouse not found.",
        )

    return inventory


# 6. View warehouse inventory
@router.get(
    "/{warehouse_id}/inventory",
    response_model=List[InventoryResponse],
)
def view_inventory(
    warehouse_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    warehouse = get_warehouse_by_id(db, warehouse_id)

    if warehouse is None:
        raise HTTPException(
            status_code=404,
            detail="Warehouse not found.",
        )

    return get_warehouse_inventory(db, warehouse_id)