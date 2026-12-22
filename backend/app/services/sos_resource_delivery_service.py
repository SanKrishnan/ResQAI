"""
SOS Resource Delivery Service.

Handles delivery creation, status updates,
and delivery tracking.
"""

from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.sos_resource_delivery import SOSResourceDelivery
from app.models.sos_resource_recommendation import SOSResourceRecommendation


def create_delivery(
    db: Session,
    recommendation_id: str,
):
    """
    Create a delivery record for an allocated recommendation.
    """

    try:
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

        if recommendation.status != "allocated":
            raise ValueError(
                "Delivery can only be created for allocated resources."
            )

        existing_delivery = (
            db.query(SOSResourceDelivery)
            .filter(
                SOSResourceDelivery.recommendation_id == recommendation_id
            )
            .first()
        )

        if existing_delivery:
            raise ValueError("Delivery record already exists.")

        delivery = SOSResourceDelivery(
            recommendation_id=recommendation.id,
            sos_request_id=recommendation.sos_request_id,
            warehouse_id=recommendation.warehouse_id,
            status="ready_for_dispatch",
        )

        db.add(delivery)
        db.commit()
        db.refresh(delivery)

        return delivery

    except Exception:
        db.rollback()
        raise


def get_delivery_by_id(
    db: Session,
    delivery_id: str,
):
    return (
        db.query(SOSResourceDelivery)
        .filter(SOSResourceDelivery.id == delivery_id)
        .first()
    )


def get_deliveries_by_sos(
    db: Session,
    sos_request_id: str,
):
    return (
        db.query(SOSResourceDelivery)
        .filter(
            SOSResourceDelivery.sos_request_id == sos_request_id
        )
        .order_by(SOSResourceDelivery.created_at.desc())
        .all()
    )


def update_delivery_status(
    db: Session,
    delivery_id: str,
    new_status: str,
    delivery_person: str = None,
    delivery_phone: str = None,
    vehicle_number: str = None,
    dispatch_notes: str = None,
    received_by: str = None,
    delivery_notes: str = None,
):
    """
    Update delivery status while enforcing valid transitions.
    """

    valid_transitions = {
        "ready_for_dispatch": ["dispatched"],
        "dispatched": ["in_transit"],
        "in_transit": ["delivered"],
        "delivered": [],
    }

    try:
        delivery = (
            db.query(SOSResourceDelivery)
            .filter(SOSResourceDelivery.id == delivery_id)
            .with_for_update()
            .first()
        )

        if not delivery:
            raise ValueError("Delivery record not found.")

        allowed = valid_transitions.get(delivery.status, [])

        if new_status not in allowed:
            raise ValueError(
                f"Invalid status transition from "
                f"{delivery.status} to {new_status}."
            )

        if delivery_person is not None:
            delivery.delivery_person = delivery_person

        if delivery_phone is not None:
            delivery.delivery_phone = delivery_phone

        if vehicle_number is not None:
            delivery.vehicle_number = vehicle_number

        if dispatch_notes is not None:
            delivery.dispatch_notes = dispatch_notes

        if received_by is not None:
            delivery.received_by = received_by

        if delivery_notes is not None:
            delivery.delivery_notes = delivery_notes

        if new_status == "dispatched":
            delivery.dispatched_at = datetime.now(timezone.utc)

        if new_status == "delivered":
            delivery.delivered_at = datetime.now(timezone.utc)

        delivery.status = new_status

        db.commit()
        db.refresh(delivery)

        return delivery

    except Exception:
        db.rollback()
        raise