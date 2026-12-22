
"""
Historical disaster resource demand model.

Stores resource requirements and supply information
from the disaster dataset, separately from live allocations.
"""

import uuid

from sqlalchemy import (
    Column,
    String,
    Float,
    Integer,
    Text,
    UniqueConstraint,
)

from app.database import Base


class DisasterResourceDemand(Base):
    __tablename__ = "disaster_resource_demand"

    __table_args__ = (
        UniqueConstraint("event_id", name="uq_disaster_demand_event_id"),
    )

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    # Disaster information
    event_id = Column(String(100), nullable=False, index=True)
    event_name = Column(String(255), nullable=True)
    event_type = Column(String(100), nullable=True)
    magnitude = Column(Float, nullable=True)
    event_date = Column(String(30), nullable=True)

    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    # Associated dataset warehouse
    nearest_warehouse_id = Column(String(20), nullable=True, index=True)
    nearest_warehouse_city = Column(String(100), nullable=True)
    nearest_distance_km = Column(Float, nullable=True)

    # Food resource quantities
    food_kits_required = Column(Float, default=0, nullable=False)
    food_supplied = Column(Float, default=0, nullable=False)
    food_shortage = Column(Float, default=0, nullable=False)
    food_fulfilment_percent = Column(Float, default=0, nullable=False)

    # Water resource quantities
    water_litres_required = Column(Float, default=0, nullable=False)
    water_supplied = Column(Float, default=0, nullable=False)
    water_shortage = Column(Float, default=0, nullable=False)
    water_fulfilment_percent = Column(Float, default=0, nullable=False)

    # Medical resource quantities
    medical_kits_required = Column(Float, default=0, nullable=False)
    medical_supplied = Column(Float, default=0, nullable=False)
    medical_shortage = Column(Float, default=0, nullable=False)
    medical_fulfilment_percent = Column(Float, default=0, nullable=False)

    # Overall dataset allocation information
    allocation_status = Column(String(50), nullable=True)
    total_warehouses_used = Column(Integer, default=0, nullable=False)
    warehouses_used = Column(Text, nullable=True)
