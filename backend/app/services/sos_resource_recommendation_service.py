"""
AI-assisted SOS Resource Recommendation Service.

Finds suitable warehouses based on:
1. SOS location
2. AI-predicted resource requirements
3. Available warehouse inventory
4. Distance from the emergency

IMPORTANT:
This service only creates recommendations.
It NEVER deducts warehouse inventory.
"""

from typing import List

from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.models.sos import SOSRequest
from app.models.sos_prediction import SOSPrediction
from app.models.warehouse import Warehouse, WarehouseInventory
from app.models.sos_resource_recommendation import (
    SOSResourceRecommendation,
)

from app.services.warehouse_service import calculate_distance


# Configurable planning assumption:
# One food kit is estimated as 5 kilograms.
FOOD_KG_PER_KIT = 5.0


def normalize_unit(unit: str) -> str:
    """Normalize equivalent unit names."""

    value = unit.strip().lower()

    aliases = {
        "liter": "litres",
        "liters": "litres",
        "litre": "litres",
        "litres": "litres",
        "kg": "kg",
        "kilogram": "kg",
        "kilograms": "kg",
        "kit": "kits",
        "kits": "kits",
    }

    return aliases.get(value, value)


def generate_sos_resource_recommendations(
    db: Session,
    sos_request_id: str,
) -> dict:

    try:
        # 1. Find SOS request

        sos_request = (
            db.query(SOSRequest)
            .filter(SOSRequest.id == sos_request_id)
            .first()
        )

        if not sos_request:
            raise ValueError("SOS request not found.")

        if sos_request.status != "accepted":
            raise ValueError(
                "SOS request must be accepted before generating recommendations."
            )

        # 2. Verify SOS coordinates

        if (
            sos_request.latitude is None
            or sos_request.longitude is None
        ):
            raise ValueError(
                "SOS request must have latitude and longitude."
            )

        # 3. Find AI prediction

        prediction = (
            db.query(SOSPrediction)
            .filter(
                SOSPrediction.sos_request_id == sos_request_id
            )
            .first()
        )

        if not prediction:
            raise ValueError(
                "AI prediction not found for this SOS request."
            )

        # 4. Prevent duplicate recommendations

        existing = (
            db.query(SOSResourceRecommendation)
            .filter(
                SOSResourceRecommendation.sos_request_id
                == sos_request_id
            )
            .all()
        )

        if existing:
            return {
                "message": "Recommendations already exist for this SOS request.",
                "recommendations": existing,
                "shortages": [],
            }

        # 5. Convert AI prediction into inventory requirements

        requirements = [
            {
                "resource_type": "food",
                "required_quantity": (
                    float(prediction.food_kits_required)
                    * FOOD_KG_PER_KIT
                ),
                "unit": "kg",
            },
            {
                "resource_type": "water",
                "required_quantity": float(
                    prediction.water_litres_required
                ),
                "unit": "litres",
            },
            {
                "resource_type": "medical_kits",
                "required_quantity": float(
                    prediction.medical_kits_required
                ),
                "unit": "kits",
            },
        ]

        # 6. Fetch active warehouses

        warehouses = (
            db.query(Warehouse)
            .filter(Warehouse.is_active == "true")
            .all()
        )

        if not warehouses:
            raise ValueError("No active warehouses are available.")

        # 7. Calculate distance for each warehouse

        warehouse_distances = {}

        for warehouse in warehouses:
            distance = calculate_distance(
                sos_request.latitude,
                sos_request.longitude,
                warehouse.latitude,
                warehouse.longitude,
            )

            warehouse_distances[warehouse.id] = distance

        # 8. Fetch inventory from active warehouses

        inventories = (
            db.query(WarehouseInventory)
            .filter(
                WarehouseInventory.warehouse_id.in_(
                    [warehouse.id for warehouse in warehouses]
                )
            )
            .all()
        )

        # 9. Generate recommendations using nearest warehouses first

        recommendations = []
        shortages = []

        for requirement in requirements:

            resource_type = requirement["resource_type"]
            required_quantity = requirement["required_quantity"]
            required_unit = normalize_unit(requirement["unit"])

            remaining_quantity = required_quantity

            matching_inventory = []

            for inventory in inventories:

                if (
                    inventory.resource_type.strip().lower()
                    != resource_type
                ):
                    continue

                if normalize_unit(inventory.unit) != required_unit:
                    continue

                warehouse = next(
                    (
                        item for item in warehouses
                        if item.id == inventory.warehouse_id
                    ),
                    None,
                )

                if warehouse is None:
                    continue

                if inventory.quantity <= 0:
                    continue

                matching_inventory.append(
                    (warehouse_distances[warehouse.id], inventory)
                )

            # Sort by nearest warehouse first

            matching_inventory.sort(
                key=lambda item: item[0]
            )

            # Recommend quantities without deducting stock

            for distance, inventory in matching_inventory:

                if remaining_quantity <= 0:
                    break

                recommended_quantity = min(
                    inventory.quantity,
                    remaining_quantity,
                )

                recommendation = SOSResourceRecommendation(
                    sos_request_id=sos_request_id,
                    warehouse_id=inventory.warehouse_id,
                    inventory_id=inventory.id,
                    resource_type=resource_type,
                    recommended_quantity=recommended_quantity,
                    available_quantity=inventory.quantity,
                    unit=inventory.unit,
                    distance_km=round(distance, 2),
                    status="pending",
                )

                db.add(recommendation)
                recommendations.append(recommendation)

                remaining_quantity -= recommended_quantity

            # Record any remaining shortage

            if remaining_quantity > 0:

                shortages.append(
                    {
                        "resource_type": resource_type,
                        "required_quantity": required_quantity,
                        "available_quantity": (
                            required_quantity - remaining_quantity
                        ),
                        "shortage_quantity": remaining_quantity,
                        "unit": required_unit,
                    }
                )

        # 10. Save recommendations

        db.commit()

        for recommendation in recommendations:
            db.refresh(recommendation)

        return {
            "message": "Warehouse recommendations generated successfully.",
            "recommendations": recommendations,
            "shortages": shortages,
        }

    except Exception:
        db.rollback()
        raise
    from datetime import datetime, timezone

from app.models.user import User


def approve_sos_resource_recommendation(
    db: Session,
    recommendation_id: str,
    admin: User,
    admin_notes: str = None,
):
    """
    Approve a pending SOS resource recommendation
    and deduct warehouse inventory exactly once.
    """

    try:
        # Lock the recommendation row
        recommendation = (
            db.query(SOSResourceRecommendation)
            .filter(
                SOSResourceRecommendation.id == recommendation_id
            )
            .with_for_update()
            .first()
        )

        if not recommendation:
            raise ValueError("Resource recommendation not found.")

        if recommendation.status != "pending":
            raise ValueError(
                f"Cannot approve recommendation with status: "
                f"{recommendation.status}"
            )

        # Lock the corresponding inventory row
        inventory = (
            db.query(WarehouseInventory)
            .filter(
                WarehouseInventory.id == recommendation.inventory_id
            )
            .with_for_update()
            .first()
        )

        if not inventory:
            raise ValueError("Warehouse inventory not found.")

        # Check current stock before deduction
        if inventory.quantity < recommendation.recommended_quantity:
            raise ValueError(
                "Insufficient stock. Current warehouse inventory "
                "is lower than the recommended quantity."
            )

        # Deduct stock only after admin approval
        inventory.quantity -= recommendation.recommended_quantity

        # Update recommendation
        recommendation.status = "allocated"
        recommendation.reviewed_by = admin.id
        recommendation.reviewed_at = datetime.now(timezone.utc)
        recommendation.admin_notes = admin_notes

        db.commit()
        db.refresh(recommendation)

        return recommendation

    except Exception:
        db.rollback()
        raise