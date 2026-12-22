import requests
import pandas as pd
import time
import math
from pathlib import Path

# ==========================================
# 1. SETTINGS
# ==========================================

folder = Path(__file__).parent

input_file = folder / "project_events_5000.csv"
summary_file = folder / "india_infrastructure.csv"
facilities_file = folder / "india_osm_facilities.csv"
failed_file = folder / "india_infrastructure_failed.csv"

OVERPASS_URLS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter"
]

RADIUS_METERS = 10000
REQUEST_DELAY = 12

MAX_ATTEMPTS = 5

AMENITIES = [
    "hospital",
    "clinic",
    "school",
    "fire_station"
]

HEADERS = {
    "User-Agent": "India-Disaster-Management-Student-Project/1.0"
}

# ==========================================
# 2. LOAD EVENTS
# ==========================================

events = pd.read_csv(input_file)

events["event_id"] = events["event_id"].astype(str)

events = events.dropna(
    subset=["event_id", "latitude", "longitude"]
)

events = events.drop_duplicates(
    subset=["event_id"]
).reset_index(drop=True)

print("Total Indian earthquake events:", len(events))

# ==========================================
# 3. LOAD COMPLETED EVENTS
# ==========================================

completed_ids = set()

if summary_file.exists():

    old_summary = pd.read_csv(summary_file)

    old_summary["event_id"] = (
        old_summary["event_id"].astype(str)
    )

    old_summary = old_summary[
        old_summary["event_id"].isin(events["event_id"])
    ]

    old_summary = old_summary.drop_duplicates(
        subset=["event_id"],
        keep="last"
    )

    old_summary.to_csv(summary_file, index=False)

    completed_ids = set(old_summary["event_id"])

print("Previously completed events:", len(completed_ids))

remaining = events[
    ~events["event_id"].isin(completed_ids)
].copy()

print("Remaining events:", len(remaining))

if remaining.empty:
    print("All infrastructure records already collected!")
    raise SystemExit

# ==========================================
# 4. LOAD EXISTING FACILITY IDS
# ==========================================

existing_facility_keys = set()

if facilities_file.exists():

    old_facilities = pd.read_csv(
        facilities_file,
        dtype={"event_id": str, "osm_id": str}
    )

    for _, row in old_facilities.iterrows():

        key = (
            str(row["event_id"]),
            str(row["osm_type"]),
            str(row["osm_id"])
        )

        existing_facility_keys.add(key)

# ==========================================
# 5. DISTANCE CALCULATION
# ==========================================

def calculate_distance(lat1, lon1, lat2, lon2):

    earth_radius = 6371

    lat1 = math.radians(lat1)
    lat2 = math.radians(lat2)

    delta_lat = lat2 - lat1
    delta_lon = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(delta_lon / 2) ** 2
    )

    return earth_radius * 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a)
    )

# ==========================================
# 6. CREATE QUERY FOR ONE EVENT
# ==========================================

def create_query(event):

    lat = float(event["latitude"])
    lon = float(event["longitude"])

    query_parts = []

    for amenity in AMENITIES:

        query_parts.append(
            f'node["amenity"="{amenity}"]'
            f'(around:{RADIUS_METERS},{lat},{lon});'
        )

        query_parts.append(
            f'way["amenity"="{amenity}"]'
            f'(around:{RADIUS_METERS},{lat},{lon});'
        )

        query_parts.append(
            f'relation["amenity"="{amenity}"]'
            f'(around:{RADIUS_METERS},{lat},{lon});'
        )

    query = (
        "[out:json][timeout:90];"
        "("
        + "".join(query_parts)
        + ");"
        "out center tags;"
    )

    return query

# ==========================================
# 7. DOWNLOAD WITH AUTOMATIC RETRIES
# ==========================================

def download_osm(query):

    for attempt in range(MAX_ATTEMPTS):

        url = OVERPASS_URLS[
            attempt % len(OVERPASS_URLS)
        ]

        try:

            print(
                f"Attempt {attempt + 1}/{MAX_ATTEMPTS} "
                f"using {url}"
            )

            response = requests.post(
                url,
                data={"data": query},
                headers=HEADERS,
                timeout=(30, 120)
            )

            if response.status_code in [429, 502, 503, 504]:

                print(
                    "Server busy:",
                    response.status_code
                )

                raise requests.exceptions.RequestException(
                    f"Server returned {response.status_code}"
                )

            response.raise_for_status()

            return response.json()

        except (
            requests.exceptions.RequestException,
            ValueError
        ) as error:

            print("Request failed:", error)

            if attempt < MAX_ATTEMPTS - 1:

                wait_time = min(
                    15 * (2 ** attempt),
                    120
                )

                print(
                    f"Waiting {wait_time} seconds before retry..."
                )

                time.sleep(wait_time)

    return None

# ==========================================
# 8. COLLECT INFRASTRUCTURE
# ==========================================

all_failed = []

for index, (_, event) in enumerate(
    remaining.iterrows(),
    start=1
):

    event_id = str(event["event_id"])

    event_lat = float(event["latitude"])
    event_lon = float(event["longitude"])

    print("\n================================")
    print(
        f"Processing event {index} of {len(remaining)}"
    )
    print("Event ID:", event_id)
    print("================================")

    query = create_query(event)

    data = download_osm(query)

    # --------------------------------------
    # HANDLE FAILED REQUEST
    # --------------------------------------

    if data is None:

        print("Event failed after all retries.")

        all_failed.append({
            "event_id": event_id
        })

        time.sleep(REQUEST_DELAY)

        continue

    # --------------------------------------
    # EXTRACT FACILITIES
    # --------------------------------------

    elements = data.get("elements", [])

    facilities = []

    for item in elements:

        tags = item.get("tags", {})

        amenity = tags.get("amenity")

        if amenity not in AMENITIES:
            continue

        if item["type"] == "node":

            lat = item.get("lat")
            lon = item.get("lon")

        else:

            center = item.get("center", {})

            lat = center.get("lat")
            lon = center.get("lon")

        if lat is None or lon is None:
            continue

        facilities.append({

            "osm_id": str(item["id"]),

            "osm_type": item["type"],

            "name": tags.get("name", "Unnamed"),

            "amenity": amenity,

            "latitude": lat,

            "longitude": lon

        })

    facility_df = pd.DataFrame(facilities)

    if not facility_df.empty:

        facility_df = facility_df.drop_duplicates(
            subset=["osm_type", "osm_id"]
        )

    # --------------------------------------
    # MATCH FACILITIES TO EVENT
    # --------------------------------------

    counts = {
        "hospital_count": 0,
        "clinic_count": 0,
        "school_count": 0,
        "fire_station_count": 0
    }

    matched_facilities = []

    if not facility_df.empty:

        for _, facility in facility_df.iterrows():

            distance = calculate_distance(
                event_lat,
                event_lon,
                float(facility["latitude"]),
                float(facility["longitude"])
            )

            if distance <= 10:

                amenity = facility["amenity"]

                counts[amenity + "_count"] += 1

                key = (
                    event_id,
                    str(facility["osm_type"]),
                    str(facility["osm_id"])
                )

                if key not in existing_facility_keys:

                    matched_facilities.append({

                        "event_id": event_id,

                        "osm_id": facility["osm_id"],

                        "osm_type": facility["osm_type"],

                        "name": facility["name"],

                        "amenity": amenity,

                        "distance_km": round(distance, 3),

                        "latitude": facility["latitude"],

                        "longitude": facility["longitude"]

                    })

                    existing_facility_keys.add(key)

    # --------------------------------------
    # SAVE FACILITY RECORDS
    # --------------------------------------

    if matched_facilities:

        matched_df = pd.DataFrame(
            matched_facilities
        )

        matched_df.to_csv(
            facilities_file,
            mode="a",
            header=not facilities_file.exists(),
            index=False
        )

    # --------------------------------------
    # SAVE EVENT SUMMARY IMMEDIATELY
    # --------------------------------------

    result = {

        "event_id": event_id,

        "latitude": event_lat,

        "longitude": event_lon,

        **counts,

        "radius_km": 10

    }

    result_df = pd.DataFrame([result])

    result_df.to_csv(
        summary_file,
        mode="a",
        header=not summary_file.exists(),
        index=False
    )

    print("Event successfully processed.")

    print("Facilities found:", len(facilities))

    print("Hospitals:", counts["hospital_count"])
    print("Clinics:", counts["clinic_count"])
    print("Schools:", counts["school_count"])
    print("Fire stations:", counts["fire_station_count"])

    time.sleep(REQUEST_DELAY)

# ==========================================
# 9. SAVE FAILED EVENT IDS
# ==========================================

if failed_file.exists():

    previous_failed = pd.read_csv(
        failed_file,
        dtype={"event_id": str}
    )

    previous_failed_ids = set(
        previous_failed["event_id"]
    )

else:

    previous_failed_ids = set()

current_failed_ids = set(
    item["event_id"] for item in all_failed
)

# Keep previous failures that are still incomplete.
still_failed = (
    previous_failed_ids - completed_ids
)

final_failed_ids = (
    still_failed | current_failed_ids
)

if final_failed_ids:

    pd.DataFrame({
        "event_id": sorted(final_failed_ids)
    }).to_csv(
        failed_file,
        index=False
    )

else:

    if failed_file.exists():
        failed_file.unlink()

# ==========================================
# 10. FINAL SUMMARY
# ==========================================

if summary_file.exists():

    final_df = pd.read_csv(summary_file)

    final_df["event_id"] = (
        final_df["event_id"].astype(str)
    )

    final_df = final_df.drop_duplicates(
        subset=["event_id"],
        keep="last"
    )

    final_df.to_csv(
        summary_file,
        index=False
    )

    print("\n================================")
    print("INFRASTRUCTURE COLLECTION STATUS")
    print("================================")

    print("Completed events:", len(final_df))

    print(
        "Remaining events:",
        len(events) - len(final_df)
    )

    print(
        "Total hospitals:",
        final_df["hospital_count"].sum()
    )

    print(
        "Total clinics:",
        final_df["clinic_count"].sum()
    )

    print(
        "Total schools:",
        final_df["school_count"].sum()
    )

    print(
        "Total fire stations:",
        final_df["fire_station_count"].sum()
    )

    print("\nOutput:", summary_file)

print("\nProgram finished.")