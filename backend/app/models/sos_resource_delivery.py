"""
SOS Resource Delivery Tracking Model.
Tracks allocated resources from warehouse to affected location.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    String,
    Text,
    DateTime,
    ForeignKey,
    CheckConstraint,
)

from app.database import Base


def _now():
    return datetime.now(timezone.utc)


class SOSResourceDelivery(Base):

    __tablename__ = "sos_resource_deliveries"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    recommendation_id = Column(
        String(36),
        ForeignKey(
            "sos_resource_recommendations.id",
            ondelete="CASCADE",
        ),
        nullable=False,
        unique=True,
        index=True,
    )

    sos_request_id = Column(
        String(36),
        ForeignKey("sos_requests.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    warehouse_id = Column(
        String(36),
        ForeignKey("warehouses.id", ondelete="RESTRICT"),
        nullable=False,
    )

    # ready_for_dispatch | dispatched | in_transit | delivered
    status = Column(
        String(30),
        default="ready_for_dispatch",
        nullable=False,
        index=True,
    )

    delivery_person = Column(
        String(150),
        nullable=True,
    )

    delivery_phone = Column(
        String(30),
        nullable=True,
    )

    vehicle_number = Column(
        String(50),
        nullable=True,
    )

    dispatch_notes = Column(
        Text,
        nullable=True,
    )

    received_by = Column(
        String(150),
        nullable=True,
    )

    delivery_notes = Column(
        Text,
        nullable=True,
    )

    dispatched_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    delivered_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        default=_now,
        nullable=False,
    )

    updated_at = Column(
        DateTime(timezone=True),
        default=_now,
        onupdate=_now,
        nullable=False,
    )

    __table_args__ = (
        CheckConstraint(
            "status IN ('ready_for_dispatch', "
            "'dispatched', 'in_transit', 'delivered')",
            name="ck_sos_delivery_status",
        ),
    )