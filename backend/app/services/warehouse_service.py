"""
Database operations for Warehouse Management.
Includes automatic warehouse stock notifications.
"""

import math
from typing import List, Optional

from sqlalchemy.orm import Session

from app.models.warehouse import Warehouse, WarehouseInventory
from app.schemas.warehouse import WarehouseCreate, InventoryCreate

from app.services.notification_service import (
    add_broadcast_notification,
    LOW_STOCK_THRESHOLD,
)


# 1. Register a new warehouse

def create_warehouse(
    db: Session,
    data: WarehouseCreate,
) -> Warehouse:

    warehouse = Warehouse(
        name=data.name,
        address=data.address,
        latitude=data.latitude,
        longitude=data.longitude,
        contact_person=data.contact_person,
        contact_phone=data.contact_phone,
        is_active="true",
    )

    db.add(warehouse)
    db.commit()
    db.refresh(warehouse)

    return warehouse


# 2. Get all active warehouses

def get_all_warehouses(
    db: Session,
) -> List[Warehouse]:

    return (
        db.query(Warehouse)
        .filter(Warehouse.is_active == "true")
        .order_by(Warehouse.name)
        .all()
    )


# 3. Get warehouse by ID

def get_warehouse_by_id(
    db: Session,
    warehouse_id: str,
) -> Optional[Warehouse]:

    return (
        db.query(Warehouse)
        .filter(Warehouse.id == warehouse_id)
        .first()
    )


# 4. Add or update warehouse inventory

def add_or_update_inventory(
    db: Session,
    warehouse_id: str,
    data: InventoryCreate,
) -> Optional[WarehouseInventory]:

    try:

        warehouse = get_warehouse_by_id(db, warehouse_id)

        if not warehouse:
            return None

        resource_type = data.resource_type.strip().lower()

        inventory = (
            db.query(WarehouseInventory)
            .filter(
                WarehouseInventory.warehouse_id == warehouse_id,
                WarehouseInventory.resource_type == resource_type,
            )
            .first()
        )

        previous_quantity = (
            inventory.quantity if inventory else None
        )

        # Create or update inventory

        if inventory:

            inventory.quantity = data.quantity
            inventory.unit = data.unit

        else:

            inventory = WarehouseInventory(
                warehouse_id=warehouse_id,
                resource_type=resource_type,
                quantity=data.quantity,
                unit=data.unit,
            )

            db.add(inventory)

        new_quantity = data.quantity

        # 5. Out-of-stock notification

        if (
            new_quantity == 0
            and (previous_quantity is None or previous_quantity > 0)
        ):

            add_broadcast_notification(
                db=db,
                title=f"Out of Stock: {resource_type.title()}",
                message=(
                    f"{warehouse.name} currently has zero "
                    f"stock of {resource_type}. "
                    "Please replenish the inventory."
                ),
                notification_type="out_of_stock",
            )

        # 6. Low-stock notification

        elif (
            0 < new_quantity <= LOW_STOCK_THRESHOLD
            and (
                previous_quantity is None
                or previous_quantity > LOW_STOCK_THRESHOLD
            )
        ):

            add_broadcast_notification(
                db=db,
                title=f"Low Stock Warning: {resource_type.title()}",
                message=(
                    f"{warehouse.name} currently has only "
                    f"{new_quantity} {data.unit} of "
                    f"{resource_type}. "
                    "Please replenish the inventory."
                ),
                notification_type="low_stock",
            )

        # 7. Stock replenishment notification

        elif (
            previous_quantity is not None
            and previous_quantity <= LOW_STOCK_THRESHOLD
            and new_quantity > LOW_STOCK_THRESHOLD
        ):

            add_broadcast_notification(
                db=db,
                title=f"Stock Replenished: {resource_type.title()}",
                message=(
                    f"{warehouse.name} has replenished "
                    f"{resource_type} inventory. "
                    f"Updated quantity: {new_quantity} "
                    f"{data.unit}."
                ),
                notification_type="stock_replenished",
            )

        # 8. Save inventory and notifications together

        db.commit()
        db.refresh(inventory)

        return inventory

    except Exception:
        db.rollback()
        raise


# 5. Get warehouse inventory

def get_warehouse_inventory(
    db: Session,
    warehouse_id: str,
) -> List[WarehouseInventory]:

    return (
        db.query(WarehouseInventory)
        .filter(
            WarehouseInventory.warehouse_id == warehouse_id
        )
        .all()
    )


# 6. Calculate distance using Haversine formula

def calculate_distance(
    lat1: float,
    lon1: float,
    lat2: float,
    lon2: float,
) -> float:

    earth_radius = 6371

    lat1, lon1, lat2, lon2 = map(
        math.radians,
        [lat1, lon1, lat2, lon2],
    )

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    c = 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a),
    )

    return earth_radius * c


# 7. Find nearest warehouse

def find_nearest_warehouse(
    db: Session,
    latitude: float,
    longitude: float,
) -> Optional[dict]:

    warehouses = get_all_warehouses(db)

    if not warehouses:
        return None

    nearest = min(
        warehouses,
        key=lambda warehouse: calculate_distance(
            latitude,
            longitude,
            warehouse.latitude,
            warehouse.longitude,
        ),
    )

    distance = calculate_distance(
        latitude,
        longitude,
        nearest.latitude,
        nearest.longitude,
    )

    return {
        "warehouse": nearest,
        "distance_km": round(distance, 2),
    }