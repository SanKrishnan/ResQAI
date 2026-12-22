
import requests
import pandas as pd
from pathlib import Path
import time

# --------------------------------
# 1. API CONFIGURATION
# --------------------------------

overpass_urls = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter"
]

# Chennai example bounding box
south = 12.90
west = 80.15
north = 13.15
east = 80.35

# --------------------------------
# 2. OVERPASS QUERY
# --------------------------------

query = f"""
[out:json][timeout:90];
(
  node["amenity"~"^(hospital|clinic|school|fire_station)$"]
  ({south},{west},{north},{east});

  way["amenity"~"^(hospital|clinic|school|fire_station)$"]
  ({south},{west},{north},{east});

  relation["amenity"~"^(hospital|clinic|school|fire_station)$"]
  ({south},{west},{north},{east});
);
out center tags;
"""

# --------------------------------
# 3. REQUEST HEADERS
# --------------------------------

headers = {
    "User-Agent": "AI-Disaster-Relief-Project/1.0 (Python data collection)",
    "Accept": "application/json"
}

# --------------------------------
# 4. FETCH DATA FROM OSM
# --------------------------------

data = None

for url in overpass_urls:

    try:
        print(f"\nConnecting to: {url}")

        response = requests.post(
            url,
            data={"data": query},
            headers=headers,
            timeout=(20, 120)
        )

        response.raise_for_status()

        data = response.json()

        print("OpenStreetMap connection successful!")
        break

    except requests.exceptions.RequestException as error:

        print("Server request failed:", error)
        print("Trying the next Overpass server...")

    except ValueError as error:

        print("Invalid JSON response:", error)

if data is None:
    raise RuntimeError(
        "Unable to collect OSM data. "
        "Please wait and try again later."
    )

# --------------------------------
# 5. EXTRACT FACILITY INFORMATION
# --------------------------------

facilities = []

for item in data.get("elements", []):

    tags = item.get("tags", {})

    center = item.get("center", {})

    latitude = item.get("lat", center.get("lat"))
    longitude = item.get("lon", center.get("lon"))

    facilities.append({

        "osm_id": item["id"],

        "osm_type": item["type"],

        "name": tags.get("name", "Unknown"),

        "facility_type": tags.get("amenity"),

        "latitude": latitude,

        "longitude": longitude

    })

# --------------------------------
# 6. CREATE DATAFRAME
# --------------------------------

columns = [
    "osm_id",
    "osm_type",
    "name",
    "facility_type",
    "latitude",
    "longitude"
]

df = pd.DataFrame(facilities, columns=columns)

# Remove duplicate OSM elements
df = df.drop_duplicates(
    subset=["osm_type", "osm_id"]
)

# --------------------------------
# 7. FACILITY COUNT SUMMARY
# --------------------------------

facility_types = [
    "hospital",
    "clinic",
    "school",
    "fire_station"
]

summary = (
    df["facility_type"]
    .value_counts()
    .reindex(facility_types, fill_value=0)
    .rename_axis("facility_type")
    .reset_index(name="facility_count")
)

# --------------------------------
# 8. SAVE CSV FILES
# --------------------------------

folder = Path(__file__).parent

facilities_file = folder / "osm_facilities.csv"
summary_file = folder / "osm_summary.csv"

df.to_csv(facilities_file, index=False)

summary.to_csv(summary_file, index=False)

# --------------------------------
# 9. DISPLAY RESULTS
# --------------------------------

print("\n================================")
print("OPENSTREETMAP INFRASTRUCTURE DATA")
print("================================")

print("\nFacility Summary:")
print(summary.to_string(index=False))

print("\nTotal facilities collected:", len(df))

print("\nFiles saved successfully!")

print("Facilities:", facilities_file)
print("Summary:", summary_file)

print("\nOSM DATA COLLECTION COMPLETED!")
