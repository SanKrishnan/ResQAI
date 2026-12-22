"""
Business logic for Resource Allocation.
Includes automatic operational notifications.
"""

from sqlalchemy.orm import Session

from app.models.emergency import EmergencyAssistanceRequest
from app.models.warehouse import Warehouse, WarehouseInventory
from app.models.resource_allocation import ResourceAllocation

from app.schemas.resource_allocation import ResourceAllocationCreate

from app.services.notification_service import (
    add_broadcast_notification,
    LOW_STOCK_THRESHOLD,
)


def allocate_resource(
    db: Session,
    data: ResourceAllocationCreate,
):

    try:

        # 1. Verify emergency request

        emergency_request = (
            db.query(EmergencyAssistanceRequest)
            .filter(
                EmergencyAssistanceRequest.id
                == data.emergency_request_id
            )
            .first()
        )

        if not emergency_request:
            raise ValueError("Emergency request not found.")

        # 2. Verify warehouse

        warehouse = (
            db.query(Warehouse)
            .filter(
                Warehouse.id == data.warehouse_id,
                Warehouse.is_active == "true",
            )
            .first()
        )

        if not warehouse:
            raise ValueError("Active warehouse not found.")

        # 3. Find inventory

        resource_type = data.resource_type.strip().lower()

        inventory = (
            db.query(WarehouseInventory)
            .filter(
                WarehouseInventory.warehouse_id == data.warehouse_id,
                WarehouseInventory.resource_type == resource_type,
            )
            .with_for_update()
            .first()
        )

        available_quantity = (
            inventory.quantity if inventory else 0
        )

        # 4. Check stock availability

        if available_quantity < data.quantity:

            shortage_quantity = round(
                data.quantity - available_quantity,
                2,
            )

            add_broadcast_notification(
                db=db,
                title=f"Critical: {resource_type.title()} Resource Shortage",
                message=(
                    f"Warehouse: {warehouse.name}. "
                    f"Resource: {resource_type}. "
                    f"Requested quantity: {data.quantity} "
                    f"{inventory.unit if inventory else ''}. "
                    f"Available quantity: {available_quantity}. "
                    f"Shortage quantity: {shortage_quantity}. "
                    f"Emergency request ID: {data.emergency_request_id}. "
                    "Please check other warehouses or replenish stock."
                ),
                notification_type="resource_shortage",
            )

            db.commit()

            return {
                "message": "Insufficient stock available.",
                "allocation": None,
                "shortage": {
                    "resource_type": resource_type,
                    "requested_quantity": data.quantity,
                    "available_quantity": available_quantity,
                    "shortage_quantity": shortage_quantity,
                },
            }

        # 5. Deduct allocated quantity

        previous_quantity = inventory.quantity

        inventory.quantity -= data.quantity

        # 6. Create allocation record

        allocation = ResourceAllocation(
            emergency_request_id=data.emergency_request_id,
            warehouse_id=data.warehouse_id,
            inventory_id=inventory.id,
            resource_type=resource_type,
            quantity=data.quantity,
            unit=inventory.unit,
            status="allocated",
            notes=data.notes,
        )

        db.add(allocation)

        # 7. Successful allocation notification

        add_broadcast_notification(
            db=db,
            title="Resource Allocation Successful",
            message=(
                f"{data.quantity} {inventory.unit} of "
                f"{resource_type} has been allocated from "
                f"{warehouse.name}. "
                f"Remaining stock: {inventory.quantity} "
                f"{inventory.unit}."
            ),
            notification_type="allocation_success",
        )

        # 8. Check warehouse stock after allocation

        if inventory.quantity == 0 and previous_quantity > 0:

            add_broadcast_notification(
                db=db,
                title=f"Out of Stock: {resource_type.title()}",
                message=(
                    f"{warehouse.name} has run out of "
                    f"{resource_type}. "
                    "Immediate replenishment is required."
                ),
                notification_type="out_of_stock",
            )

        elif (
            0 < inventory.quantity <= LOW_STOCK_THRESHOLD
            and previous_quantity > LOW_STOCK_THRESHOLD
        ):

            add_broadcast_notification(
                db=db,
                title=f"Low Stock Warning: {resource_type.title()}",
                message=(
                    f"{warehouse.name} has only "
                    f"{inventory.quantity} {inventory.unit} "
                    f"of {resource_type} remaining. "
                    "Please replenish the inventory."
                ),
                notification_type="low_stock",
            )

        # 9. Save allocation, stock and notifications together

        db.commit()
        db.refresh(allocation)

        return {
            "message": "Resources allocated successfully.",
            "allocation": allocation,
            "shortage": None,
        }

    except Exception:
        db.rollback()
        raise