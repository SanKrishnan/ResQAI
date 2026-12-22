
"""
Business logic for disaster resource-demand analytics.

Reads historical dataset records without changing
live warehouse inventory or actual allocations.
"""

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.disaster_resource_demand import DisasterResourceDemand


def get_resource_allocation_summary(db: Session):
    """Calculate overall resource requirements and shortages."""

    model = DisasterResourceDemand

    total_events = db.query(func.count(model.id)).scalar() or 0

    def total(column):
        return db.query(func.coalesce(func.sum(column), 0)).scalar() or 0

    statuses = (
        db.query(
            model.allocation_status,
            func.count(model.id)
        )
        .group_by(model.allocation_status)
        .all()
    )

    status_counts = {
        str(status or "").strip().upper(): count
        for status, count in statuses
    }

    def resource_metric(required, supplied, shortage, unit):
        required_value = float(total(required))
        supplied_value = float(total(supplied))
        shortage_value = float(total(shortage))

        fulfilment = (
            (supplied_value / required_value) * 100
            if required_value > 0
            else 0
        )

        return {
            "required": round(required_value, 2),
            "supplied": round(supplied_value, 2),
            "shortage": round(shortage_value, 2),
            "fulfilment_percent": round(fulfilment, 2),
            "unit": unit,
        }

    return {
        "total_events": total_events,

        "allocation_status": {
            "not_supplied": status_counts.get("NOT SUPPLIED", 0),
            "partially_supplied": status_counts.get("PARTIALLY SUPPLIED", 0),
            "fully_supplied": status_counts.get("FULLY SUPPLIED", 0),
        },

        "food": resource_metric(
            model.food_kits_required,
            model.food_supplied,
            model.food_shortage,
            "kits",
        ),

        "water": resource_metric(
            model.water_litres_required,
            model.water_supplied,
            model.water_shortage,
            "litres",
        ),

        "medical": resource_metric(
            model.medical_kits_required,
            model.medical_supplied,
            model.medical_shortage,
            "kits",
        ),
    }


def get_warehouse_demand_analytics(db: Session):
    """Calculate resource demand grouped by assigned dataset warehouse."""

    model = DisasterResourceDemand

    results = (
        db.query(
            model.nearest_warehouse_id,
            model.nearest_warehouse_city,
            func.count(model.id).label("total_events"),

            func.sum(model.food_kits_required).label("food_required"),
            func.sum(model.food_supplied).label("food_supplied"),
            func.sum(model.food_shortage).label("food_shortage"),

            func.sum(model.water_litres_required).label("water_required"),
            func.sum(model.water_supplied).label("water_supplied"),
            func.sum(model.water_shortage).label("water_shortage"),

            func.sum(model.medical_kits_required).label("medical_required"),
            func.sum(model.medical_supplied).label("medical_supplied"),
            func.sum(model.medical_shortage).label("medical_shortage"),
        )
        .filter(model.nearest_warehouse_id.isnot(None))
        .group_by(
            model.nearest_warehouse_id,
            model.nearest_warehouse_city,
        )
        .order_by(func.count(model.id).desc())
        .all()
    )

    return [
        {
            "warehouse_id": row.nearest_warehouse_id,
            "warehouse_city": row.nearest_warehouse_city,
            "total_events": row.total_events,

            "food_required": float(row.food_required or 0),
            "food_supplied": float(row.food_supplied or 0),
            "food_shortage": float(row.food_shortage or 0),

            "water_required": float(row.water_required or 0),
            "water_supplied": float(row.water_supplied or 0),
            "water_shortage": float(row.water_shortage or 0),

            "medical_required": float(row.medical_required or 0),
            "medical_supplied": float(row.medical_supplied or 0),
            "medical_shortage": float(row.medical_shortage or 0),
        }
        for row in results
    ]


def get_disaster_event_analytics(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    warehouse_id: str = None,
    allocation_status: str = None,
    event_type: str = None,
):
    """Return paginated disaster events with optional filters."""

    query = db.query(DisasterResourceDemand)

    if warehouse_id:
        query = query.filter(
            DisasterResourceDemand.nearest_warehouse_id == warehouse_id
        )

    if allocation_status:
        query = query.filter(
            func.upper(DisasterResourceDemand.allocation_status)
            == allocation_status.strip().upper()
        )

    if event_type:
        query = query.filter(
            func.lower(DisasterResourceDemand.event_type)
            == event_type.strip().lower()
        )

    total_records = query.count()

    records = (
        query
        .order_by(DisasterResourceDemand.event_date.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "total": total_records,
        "events": records,
    }
