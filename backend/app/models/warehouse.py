
"""
Warehouse and WarehouseInventory database models.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    ForeignKey,
    String,
    Integer,
    UniqueConstraint,
    CheckConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


def _now():
    return datetime.now(timezone.utc)


class Warehouse(Base):
    __tablename__ = "warehouses"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))

    warehouse_code = Column(String(20), unique=True, nullable=True, index=True)

    name = Column(String(150), nullable=False)
    address = Column(String(500), nullable=False)

    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    dataset_event_count = Column(Integer, default=0, nullable=False)

    contact_person = Column(String(150), nullable=True)
    contact_phone = Column(String(30), nullable=True)

    is_active = Column(String(10), default="true", nullable=False)

    created_at = Column(DateTime(timezone=True), default=_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=_now, onupdate=_now, nullable=False)

    inventory = relationship(
        "WarehouseInventory",
        back_populates="warehouse",
        cascade="all, delete-orphan",
    )


class WarehouseInventory(Base):
    __tablename__ = "warehouse_inventory"

    __table_args__ = (
        UniqueConstraint("warehouse_id", "resource_type", name="uq_warehouse_resource"),
        CheckConstraint("quantity >= 0", name="ck_inventory_quantity_positive"),
    )

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))

    warehouse_id = Column(
        String(36),
        ForeignKey("warehouses.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    resource_type = Column(String(50), nullable=False)
    quantity = Column(Float, default=0, nullable=False)
    unit = Column(String(30), nullable=False)

    updated_at = Column(DateTime(timezone=True), default=_now, onupdate=_now, nullable=False)

    warehouse = relationship("Warehouse", back_populates="inventory")
