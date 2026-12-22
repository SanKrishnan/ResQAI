"""
Resource Allocation model.
Tracks resources allocated from warehouses to emergency requests.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    ForeignKey,
    String,
    Text,
    CheckConstraint,
)

from app.database import Base


def _now():
    return datetime.now(timezone.utc)


class ResourceAllocation(Base):
    __tablename__ = "resource_allocations"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    # Emergency request receiving the resources
    emergency_request_id = Column(
        String(36),
        ForeignKey(
            "emergency_assistance_requests.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )

    # Warehouse supplying the resources
    warehouse_id = Column(
        String(36),
        ForeignKey("warehouses.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    # Exact inventory record used for allocation
    inventory_id = Column(
        String(36),
        ForeignKey("warehouse_inventory.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    resource_type = Column(String(50), nullable=False)
    quantity = Column(Float, nullable=False)
    unit = Column(String(30), nullable=False)

    # allocated | delivered | cancelled
    status = Column(
        String(30),
        default="allocated",
        nullable=False
    )

    notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=_now,
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        default=_now,
        onupdate=_now,
        nullable=False
    )

    __table_args__ = (
        CheckConstraint(
            "quantity > 0",
            name="check_allocation_quantity_positive"
        ),
        CheckConstraint(
            "status IN ('allocated', 'delivered', 'cancelled')",
            name="check_allocation_status"
        ),
    )