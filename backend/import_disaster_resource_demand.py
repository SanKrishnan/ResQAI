
"""
Import disaster resource-demand records from the CSV dataset.

This script does not modify live warehouse inventory
or actual emergency resource allocations.
"""

import csv
import math
from pathlib import Path

from app.database import SessionLocal, engine, Base
from app.models.disaster_resource_demand import DisasterResourceDemand


BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = (
    BASE_DIR / "data" / "feature_engineered_dataset_final (1).csv"
)


def clean_value(value):
    """Convert empty and NaN values into None."""
    if value is None:
        return None

    value = str(value).strip()

    if not value or value.lower() in {"nan", "none", "null"}:
        return None

    return value


def get_float(value, default=0.0):
    """Safely convert CSV values into floats."""
    value = clean_value(value)

    if value is None:
        return default

    try:
        number = float(value)

        if not math.isfinite(number):
            return default

        return number

    except (ValueError, TypeError):
        return default


def get_int(value, default=0):
    """Safely convert CSV values into integers."""
    return int(get_float(value, default))


def read_dataset():
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found: {DATASET_PATH}"
        )

    records = []

    with open(
        DATASET_PATH,
        "r",
        encoding="utf-8-sig",
        newline="",
    ) as file:

        reader = csv.DictReader(file)

        required_columns = {
            "event_id",
            "event_name",
            "event_type",
            "magnitude",
            "event_date",
            "latitude",
            "longitude",
            "nearest_warehouse_id",
            "nearest_warehouse_city",
            "nearest_distance_km",
            "food_kits_required",
            "food_supplied",
            "food_shortage",
            "food_fulfilment_percent",
            "water_litres_required",
            "water_supplied",
            "water_shortage",
            "water_fulfilment_percent",
            "medical_kits_required",
            "medical_supplied",
            "medical_shortage",
            "medical_fulfilment_percent",
            "allocation_status",
            "total_warehouses_used",
            "warehouses_used",
        }

        missing_columns = required_columns - set(
            reader.fieldnames or []
        )

        if missing_columns:
            raise ValueError(
                f"Dataset is missing columns: "
                f"{sorted(missing_columns)}"
            )

        for row in reader:

            event_id = clean_value(row.get("event_id"))

            if not event_id:
                continue

            records.append({
                "event_id": event_id,
                "event_name": clean_value(row.get("event_name")),
                "event_type": clean_value(row.get("event_type")),
                "magnitude": get_float(row.get("magnitude")),
                "event_date": clean_value(row.get("event_date")),

                "latitude": get_float(row.get("latitude")),
                "longitude": get_float(row.get("longitude")),

                "nearest_warehouse_id": clean_value(
                    row.get("nearest_warehouse_id")
                ),
                "nearest_warehouse_city": clean_value(
                    row.get("nearest_warehouse_city")
                ),
                "nearest_distance_km": get_float(
                    row.get("nearest_distance_km")
                ),

                "food_kits_required": get_float(
                    row.get("food_kits_required")
                ),
                "food_supplied": get_float(
                    row.get("food_supplied")
                ),
                "food_shortage": get_float(
                    row.get("food_shortage")
                ),
                "food_fulfilment_percent": get_float(
                    row.get("food_fulfilment_percent")
                ),

                "water_litres_required": get_float(
                    row.get("water_litres_required")
                ),
                "water_supplied": get_float(
                    row.get("water_supplied")
                ),
                "water_shortage": get_float(
                    row.get("water_shortage")
                ),
                "water_fulfilment_percent": get_float(
                    row.get("water_fulfilment_percent")
                ),

                "medical_kits_required": get_float(
                    row.get("medical_kits_required")
                ),
                "medical_supplied": get_float(
                    row.get("medical_supplied")
                ),
                "medical_shortage": get_float(
                    row.get("medical_shortage")
                ),
                "medical_fulfilment_percent": get_float(
                    row.get("medical_fulfilment_percent")
                ),

                "allocation_status": clean_value(
                    row.get("allocation_status")
                ),

                "total_warehouses_used": get_int(
                    row.get("total_warehouses_used")
                ),

                "warehouses_used": clean_value(
                    row.get("warehouses_used")
                ),
            })

    return records


def import_records():

    # Create the new table if it does not exist.
    Base.metadata.create_all(bind=engine)

    records = read_dataset()

    db = SessionLocal()

    inserted = 0
    updated = 0

    try:
        for record in records:

            existing = (
                db.query(DisasterResourceDemand)
                .filter(
                    DisasterResourceDemand.event_id
                    == record["event_id"]
                )
                .first()
            )

            if existing:

                for key, value in record.items():
                    setattr(existing, key, value)

                updated += 1

            else:

                db.add(
                    DisasterResourceDemand(**record)
                )

                inserted += 1

        db.commit()

        total = (
            db.query(DisasterResourceDemand)
            .count()
        )

        print("\nDATASET IMPORT COMPLETED")
        print("------------------------")
        print("Dataset records processed:", len(records))
        print("New records inserted:", inserted)
        print("Existing records updated:", updated)
        print("Total records in database:", total)

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    import_records()
