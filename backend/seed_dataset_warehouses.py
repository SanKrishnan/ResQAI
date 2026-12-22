
import csv
from pathlib import Path

from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.warehouse import Warehouse


BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = (
    BASE_DIR / "data" / "feature_engineered_dataset_final (1).csv"
)


# Dataset warehouse details and approximate city-centre coordinates.
WAREHOUSE_DETAILS = {
    "WH001": {
        "city": "Chennai",
        "state": "Tamil Nadu",
        "latitude": 13.0827,
        "longitude": 80.2707,
    },
    "WH003": {
        "city": "Hyderabad",
        "state": "Telangana",
        "latitude": 17.3850,
        "longitude": 78.4867,
    },
    "WH004": {
        "city": "Mumbai",
        "state": "Maharashtra",
        "latitude": 19.0760,
        "longitude": 72.8777,
    },
    "WH005": {
        "city": "Pune",
        "state": "Maharashtra",
        "latitude": 18.5204,
        "longitude": 73.8567,
    },
    "WH006": {
        "city": "Delhi",
        "state": "Delhi",
        "latitude": 28.6139,
        "longitude": 77.2090,
    },
    "WH007": {
        "city": "Kolkata",
        "state": "West Bengal",
        "latitude": 22.5726,
        "longitude": 88.3639,
    },
    "WH008": {
        "city": "Guwahati",
        "state": "Assam",
        "latitude": 26.1445,
        "longitude": 91.7362,
    },
    "WH009": {
        "city": "Lucknow",
        "state": "Uttar Pradesh",
        "latitude": 26.8467,
        "longitude": 80.9462,
    },
    "WH010": {
        "city": "Jaipur",
        "state": "Rajasthan",
        "latitude": 26.9124,
        "longitude": 75.7873,
    },
    "WH011": {
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "latitude": 23.2599,
        "longitude": 77.4126,
    },
    "WH013": {
        "city": "Bhubaneswar",
        "state": "Odisha",
        "latitude": 20.2961,
        "longitude": 85.8245,
    },
    "WH014": {
        "city": "Ahmedabad",
        "state": "Gujarat",
        "latitude": 23.0225,
        "longitude": 72.5714,
    },
    "WH015": {
        "city": "Patna",
        "state": "Bihar",
        "latitude": 25.5941,
        "longitude": 85.1376,
    },
}


def read_dataset_counts():
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found: {DATASET_PATH}"
        )

    counts = {}

    with open(
        DATASET_PATH,
        "r",
        encoding="utf-8-sig",
        newline="",
    ) as file:

        reader = csv.DictReader(file)

        required_columns = {
            "nearest_warehouse_id",
            "nearest_warehouse_city",
        }

        if not required_columns.issubset(reader.fieldnames or []):
            raise ValueError(
                "Dataset is missing required warehouse columns."
            )

        for row in reader:
            code = (row.get("nearest_warehouse_id") or "").strip()
            city = (row.get("nearest_warehouse_city") or "").strip()

            if not code:
                continue

            if code not in WAREHOUSE_DETAILS:
                continue

            counts.setdefault(code, {"city": city, "count": 0})
            counts[code]["count"] += 1

    return counts


def seed_warehouses(db: Session):

    counts = read_dataset_counts()

    created = 0
    updated = 0
    reused = 0

    for code, details in WAREHOUSE_DETAILS.items():

        dataset_record = counts.get(code)

        if not dataset_record:
            print(f"Skipping {code}: no matching dataset events.")
            continue

        city = details["city"]
        event_count = dataset_record["count"]

        warehouse = (
            db.query(Warehouse)
            .filter(Warehouse.warehouse_code == code)
            .first()
        )

        # Reuse the existing Chennai Central Warehouse for WH001.
        if warehouse is None and code == "WH001":

            existing_chennai = (
                db.query(Warehouse)
                .filter(
                    Warehouse.name == "Chennai Central Warehouse"
                )
                .first()
            )

            if existing_chennai and not existing_chennai.warehouse_code:
                warehouse = existing_chennai
                reused += 1

        if warehouse:

            warehouse.warehouse_code = code
            warehouse.dataset_event_count = event_count

            updated += 1

            print(
                f"Updated: {code} - {city} "
                f"({event_count} events)"
            )

        else:

            warehouse = Warehouse(
                warehouse_code=code,
                name=f"{city} Relief Warehouse",
                address=f"{city}, {details['state']}, India",
                latitude=details["latitude"],
                longitude=details["longitude"],
                dataset_event_count=event_count,
                contact_person=None,
                contact_phone=None,
                is_active="true",
            )

            db.add(warehouse)
            created += 1

            print(
                f"Created: {code} - {city} "
                f"({event_count} events)"
            )

    db.commit()

    print("\nWAREHOUSE IMPORT COMPLETED")
    print("---------------------------")
    print("New warehouses:", created)
    print("Existing warehouses updated:", updated)
    print("Existing Chennai warehouse reused:", reused)


def main():

    db = SessionLocal()

    try:
        seed_warehouses(db)

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    main()
