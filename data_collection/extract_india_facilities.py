import pandas as pd
import numpy as np
from pathlib import Path
from pyrosm import OSM
import sys
import time

# ==========================================================
# 1. FILE PATHS AND SETTINGS
# ==========================================================

folder = Path(__file__).parent

# Your downloaded India OSM file
pbf_file = folder / "india-261113.osm.pbf"

# India-filtered earthquake events
events_file = folder / "project_events_5000.csv"

# Output files
facilities_output = folder / "india_osm_facilities_local.csv"
infrastructure_output = folder / "india_infrastructure_local.csv"
matches_output = folder / "india_event_facility_matches_local.csv"

RADIUS_KM = 10

AMENITIES = [
    "hospital",
    "clinic",
    "school",
    "fire_station"
]


# ==========================================================
# 2. CHECK INPUT FILES
# ==========================================================

print("\n==========================================")
print("INDIA OSM INFRASTRUCTURE DATA COLLECTION")
print("==========================================")

if not pbf_file.exists():
    raise FileNotFoundError(
        f"\nOSM PBF file not found:\n{pbf_file}\n"
        "Place india-261113.osm.pbf inside the data_collection folder."
    )

if not events_file.exists():
    raise FileNotFoundError(
        f"\nEvent CSV file not found:\n{events_file}"
    )

print("\nOSM file found:", pbf_file.name)
print("Event file found:", events_file.name)


# ==========================================================
# 3. LOAD EARTHQUAKE EVENTS
# ==========================================================

print("\nLoading earthquake events...")

events = pd.read_csv(events_file)

required_columns = ["event_id", "latitude", "longitude"]

for column in required_columns:
    if column not in events.columns:
        raise ValueError(
            f"Required column '{column}' is missing from event CSV."
        )

events = events.dropna(
    subset=["latitude", "longitude"]
).copy()

events["latitude"] = pd.to_numeric(
    events["latitude"], errors="coerce"
)

events["longitude"] = pd.to_numeric(
    events["longitude"], errors="coerce"
)

events = events.dropna(
    subset=["latitude", "longitude"]
).copy()

print("Earthquake events loaded:", len(events))


# ==========================================================
# 4. READ INDIA OSM PBF FILE
# ==========================================================

print("\nReading India OpenStreetMap PBF file...")
print("This may take several minutes.")
print("Please do not close VS Code.")

start_time = time.time()

osm = OSM(str(pbf_file))

print("\nExtracting hospitals, clinics, schools and fire stations...")

facilities = osm.get_data_by_custom_criteria(
    custom_filter={
        "amenity": AMENITIES
    },
    filter_type="keep",
    tags_as_columns=["amenity", "name"]
)

if facilities is None or facilities.empty:
    raise ValueError(
        "No matching facilities were found in the OSM PBF file."
    )

print("\nOSM facilities extracted:", len(facilities))


# ==========================================================
# 5. CLEAN FACILITY DATA
# ==========================================================

print("\nCleaning facility data...")

# Check geometry
facilities = facilities[
    facilities.geometry.notna()
].copy()

# Convert polygons and lines into representative points
facilities["geometry"] = facilities.geometry.apply(
    lambda geom: geom.representative_point()
)

# Extract latitude and longitude
facilities["longitude"] = facilities.geometry.x
facilities["latitude"] = facilities.geometry.y

# Ensure required columns exist
if "amenity" not in facilities.columns:
    raise ValueError("The OSM data does not contain an amenity column.")

if "name" not in facilities.columns:
    facilities["name"] = "Unnamed"

# Handle missing names
facilities["name"] = facilities["name"].fillna("Unnamed")

# Create OSM ID column
if "id" in facilities.columns:
    facilities["osm_id"] = facilities["id"]
elif "osm_id" not in facilities.columns:
    facilities["osm_id"] = np.arange(1, len(facilities) + 1)

# Create OSM type column if missing
if "osm_type" not in facilities.columns:
    facilities["osm_type"] = "unknown"

# Keep only required columns
facilities = facilities[
    [
        "osm_id",
        "osm_type",
        "name",
        "amenity",
        "latitude",
        "longitude"
    ]
].copy()

# Remove duplicate OSM objects
facilities = facilities.drop_duplicates(
    subset=["osm_id", "osm_type"]
)

# Keep valid coordinates
facilities = facilities[
    facilities["latitude"].between(-90, 90)
    & facilities["longitude"].between(-180, 180)
].copy()

print("Cleaned facilities:", len(facilities))


# ==========================================================
# 6. SAVE COMPLETE FACILITY DATASET
# ==========================================================

facilities.to_csv(
    facilities_output,
    index=False,
    encoding="utf-8-sig"
)

print("\nFacility dataset saved:")
print(facilities_output)


# ==========================================================
# 7. PREPARE HAVERSINE DISTANCE CALCULATION
# ==========================================================

def haversine_distance(lat1, lon1, lat2, lon2):

    """
    Calculate distance between two geographic coordinates.
    Returns distance in kilometres.
    """

    earth_radius = 6371.0

    lat1 = np.radians(lat1)
    lon1 = np.radians(lon1)

    lat2 = np.radians(lat2)
    lon2 = np.radians(lon2)

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        np.sin(dlat / 2) ** 2
        + np.cos(lat1)
        * np.cos(lat2)
        * np.sin(dlon / 2) ** 2
    )

    c = 2 * np.arcsin(np.sqrt(a))

    return earth_radius * c


# Convert facility coordinates into NumPy arrays
facility_latitudes = facilities["latitude"].to_numpy()
facility_longitudes = facilities["longitude"].to_numpy()

facility_amenities = facilities["amenity"].to_numpy()


# ==========================================================
# 8. CALCULATE INFRASTRUCTURE WITHIN 10 KM
# ==========================================================

print("\nCalculating infrastructure around each earthquake...")
print("Search radius:", RADIUS_KM, "km")

infrastructure_records = []
match_records = []

total_events = len(events)

for index, (_, event) in enumerate(events.iterrows(), start=1):

    event_id = event["event_id"]

    event_lat = float(event["latitude"])
    event_lon = float(event["longitude"])

    # Quick bounding-box filter before distance calculation
    lat_margin = RADIUS_KM / 110.574

    lon_margin = RADIUS_KM / (
        111.320 * max(abs(np.cos(np.radians(event_lat))), 0.01)
    )

    candidate_mask = (
        (facility_latitudes >= event_lat - lat_margin)
        & (facility_latitudes <= event_lat + lat_margin)
        & (facility_longitudes >= event_lon - lon_margin)
        & (facility_longitudes <= event_lon + lon_margin)
    )

    candidate_indices = np.where(candidate_mask)[0]

    if len(candidate_indices) > 0:

        candidate_latitudes = facility_latitudes[candidate_indices]
        candidate_longitudes = facility_longitudes[candidate_indices]

        distances = haversine_distance(
            event_lat,
            event_lon,
            candidate_latitudes,
            candidate_longitudes
        )

        nearby_mask = distances <= RADIUS_KM

        nearby_indices = candidate_indices[nearby_mask]
        nearby_distances = distances[nearby_mask]

    else:

        nearby_indices = np.array([], dtype=int)
        nearby_distances = np.array([])

    # Get nearby facilities
    nearby_facilities = facilities.iloc[nearby_indices].copy()

    # Count each facility type
    counts = {
        "hospital_count": int(
            (nearby_facilities["amenity"] == "hospital").sum()
        ),

        "clinic_count": int(
            (nearby_facilities["amenity"] == "clinic").sum()
        ),

        "school_count": int(
            (nearby_facilities["amenity"] == "school").sum()
        ),

        "fire_station_count": int(
            (nearby_facilities["amenity"] == "fire_station").sum()
        )
    }

    # Save infrastructure summary
    infrastructure_records.append({

        "event_id": event_id,

        "latitude": event_lat,

        "longitude": event_lon,

        "hospital_count": counts["hospital_count"],

        "clinic_count": counts["clinic_count"],

        "school_count": counts["school_count"],

        "fire_station_count": counts["fire_station_count"],

        "total_facilities": len(nearby_facilities),

        "radius_km": RADIUS_KM

    })

    # Save individual event-facility matches
    for facility_index, distance in zip(
        nearby_indices,
        nearby_distances
    ):

        facility = facilities.iloc[facility_index]

        match_records.append({

            "event_id": event_id,

            "osm_id": facility["osm_id"],

            "osm_type": facility["osm_type"],

            "facility_name": facility["name"],

            "amenity": facility["amenity"],

            "facility_latitude": facility["latitude"],

            "facility_longitude": facility["longitude"],

            "distance_km": round(float(distance), 3)

        })

    # Progress display
    if index % 10 == 0 or index == total_events:

        print(
            f"Processed {index}/{total_events} events"
        )


# ==========================================================
# 9. SAVE INFRASTRUCTURE SUMMARY
# ==========================================================

infrastructure_df = pd.DataFrame(infrastructure_records)

infrastructure_df.to_csv(
    infrastructure_output,
    index=False,
    encoding="utf-8-sig"
)

print("\nInfrastructure summary saved:")
print(infrastructure_output)


# ==========================================================
# 10. SAVE EVENT-FACILITY MATCHES
# ==========================================================

matches_df = pd.DataFrame(match_records)

matches_df.to_csv(
    matches_output,
    index=False,
    encoding="utf-8-sig"
)

print("\nEvent-facility matches saved:")
print(matches_output)


# ==========================================================
# 11. DISPLAY FINAL REPORT
# ==========================================================

elapsed_time = (time.time() - start_time) / 60

print("\n")
print("==========================================")
print("INDIA OSM COLLECTION COMPLETED")
print("==========================================")

print("Earthquake events processed:", len(events))

print("Total OSM facilities:", len(facilities))

print("Total nearby facility matches:", len(matches_df))

print("\nInfrastructure summary:")

print(
    infrastructure_df[
        [
            "hospital_count",
            "clinic_count",
            "school_count",
            "fire_station_count"
        ]
    ].sum()
)

print("\nOutput files:")

print("1.", facilities_output.name)

print("2.", infrastructure_output.name)

print("3.", matches_output.name)

print("\nTotal processing time:", round(elapsed_time, 2), "minutes")

print("\nAll tasks completed successfully!")
print("==========================================")