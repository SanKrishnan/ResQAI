
"""
WorldPop-derived historical population reference service.

Finds the nearest geographical record in the event-based CSV dataset.
This is a reference estimate, not an exact current population count.
"""

from pathlib import Path
from math import radians, sin, cos, sqrt, atan2
from functools import lru_cache

import pandas as pd


# Project paths
BASE_DIR = Path(__file__).resolve().parents[2]

CSV_PATH = (
    BASE_DIR
    / "data"
    / "feature_engineered_dataset_final (1).csv"
)

# Maximum acceptable distance for a matching record.
# Records farther away will not be returned.
MAX_MATCH_DISTANCE_KM = 25.0


@lru_cache(maxsize=1)
def load_population_dataset():
    """Load and cache the population dataset once."""

    if not CSV_PATH.exists():
        raise FileNotFoundError(
            f"WorldPop dataset not found: {CSV_PATH}"
        )

    df = pd.read_csv(CSV_PATH)

    required_columns = [
        "latitude",
        "longitude",
        "event_id",
        "event_name",
        "event_type",
        "exposed_population",
        "population_within",
        "population_year",
        "exposure_radius_km",
    ]

    missing_columns = [
        column
        for column in required_columns
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required CSV columns: {missing_columns}"
        )

    # Convert geographical and population values safely.
    numeric_columns = [
        "latitude",
        "longitude",
        "exposed_population",
        "population_within",
        "population_year",
        "exposure_radius_km",
    ]

    for column in numeric_columns:
        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

    df = df.dropna(
        subset=[
            "latitude",
            "longitude",
            "exposed_population",
            "population_within",
        ]
    ).copy()

    return df


def calculate_distance_km(lat1, lon1, lat2, lon2):
    """Calculate geographical distance using Haversine formula."""

    earth_radius_km = 6371.0

    lat1, lon1, lat2, lon2 = map(
        radians,
        [lat1, lon1, lat2, lon2]
    )

    delta_lat = lat2 - lat1
    delta_lon = lon2 - lon1

    a = (
        sin(delta_lat / 2) ** 2
        + cos(lat1)
        * cos(lat2)
        * sin(delta_lon / 2) ** 2
    )

    c = 2 * atan2(sqrt(a), sqrt(1 - a))

    return earth_radius_km * c


def get_nearest_population(latitude: float, longitude: float):
    """
    Find the nearest historical event population record.

    Returns None if no record is within the acceptable distance.
    """

    if not -90 <= latitude <= 90:
        raise ValueError("Latitude must be between -90 and 90.")

    if not -180 <= longitude <= 180:
        raise ValueError("Longitude must be between -180 and 180.")

    df = load_population_dataset()

    distances = df.apply(
        lambda row: calculate_distance_km(
            latitude,
            longitude,
            row["latitude"],
            row["longitude"],
        ),
        axis=1,
    )

    nearest_index = distances.idxmin()
    nearest = df.loc[nearest_index]

    distance = float(distances.loc[nearest_index])

    if distance > MAX_MATCH_DISTANCE_KM:
        return {
            "available": False,
            "message": (
                "No nearby historical population record "
                "was found within 25 km."
            ),
            "maximum_match_distance_km": MAX_MATCH_DISTANCE_KM,
        }

    population_year = nearest["population_year"]

    return {
        "available": True,
        "reference_type": "WorldPop-derived historical event reference",
        "label": (
            "Historical earthquake-event population reference. "
            "Not an exact current population estimate."
        ),
        "exposed_population": round(
            float(nearest["exposed_population"]), 2
        ),
        "population_within": round(
            float(nearest["population_within"]), 2
        ),
        "population_year": (
            int(population_year)
            if pd.notna(population_year)
            else None
        ),
        "event_id": str(nearest["event_id"]),
        "event_name": str(nearest["event_name"]),
        "event_type": str(nearest["event_type"]),
        "event_latitude": float(nearest["latitude"]),
        "event_longitude": float(nearest["longitude"]),
        "exposure_radius_km": float(
            nearest["exposure_radius_km"]
        ),
        "match_distance_km": round(distance, 2),
    }
