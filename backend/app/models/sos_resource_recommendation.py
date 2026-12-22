"""
SOS Resource Recommendation model.
Stores AI-recommended resources and admin approval details.
Inventory is deducted only after approval.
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


class SOSResourceRecommendation(Base):

    __tablename__ = "sos_resource_recommendations"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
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
        index=True,
    )

    inventory_id = Column(
        String(36),
        ForeignKey("warehouse_inventory.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    resource_type = Column(String(50), nullable=False)

    recommended_quantity = Column(Float, nullable=False)

    available_quantity = Column(Float, nullable=False)

    unit = Column(String(30), nullable=False)

    distance_km = Column(Float, nullable=False)

    # pending | approved | rejected | allocated
    status = Column(
        String(30),
        default="pending",
        nullable=False,
        index=True,
    )

    admin_notes = Column(Text, nullable=True)

    reviewed_by = Column(
        String(36),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    reviewed_at = Column(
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
            "recommended_quantity > 0",
            name="ck_sos_recommendation_quantity",
        ),
        CheckConstraint(
            "available_quantity >= 0",
            name="ck_sos_recommendation_available",
        ),
        CheckConstraint(
            "distance_km >= 0",
            name="ck_sos_recommendation_distance",
        ),
        CheckConstraint(
            "status IN ('pending', 'approved', 'rejected', 'allocated')",
            name="ck_sos_recommendation_status",
        ),
    )