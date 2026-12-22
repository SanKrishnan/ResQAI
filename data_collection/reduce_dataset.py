import pandas as pd
import requests
from pathlib import Path
from shapely.geometry import shape, Point

folder = Path(__file__).parent

# --------------------------------
# 1. LOAD ORIGINAL USGS DATA
# --------------------------------

input_file = folder / "disaster_events.csv"

df = pd.read_csv(input_file)

print("Original records:", len(df))

df = df.dropna(
    subset=["event_id", "latitude", "longitude", "event_date"]
)

df = df.drop_duplicates(subset=["event_id"])

# --------------------------------
# 2. DOWNLOAD INDIA BOUNDARY
# --------------------------------

print("\nDownloading India geographical boundary...")

url = (
    "https://raw.githubusercontent.com/"
    "datasets/geo-countries/main/data/countries.geojson"
)

response = requests.get(url, timeout=120)
response.raise_for_status()

geo_data = response.json()

india_polygon = None

for feature in geo_data["features"]:

    if feature["properties"].get("name") == "India":

        india_polygon = shape(feature["geometry"])
        break

if india_polygon is None:
    raise ValueError("India boundary not found!")

print("India boundary loaded successfully.")

# --------------------------------
# 3. FILTER EVENTS INSIDE INDIA
# --------------------------------

print("\nFiltering Indian earthquake events...")

def is_inside_india(row):

    point = Point(
        float(row["longitude"]),
        float(row["latitude"])
    )

    return india_polygon.covers(point)

df["inside_india"] = df.apply(
    is_inside_india,
    axis=1
)

india_df = df[
    df["inside_india"]
].copy()

india_df = india_df.drop(
    columns=["inside_india"]
)

print("Events inside India:", len(india_df))

# --------------------------------
# 4. SELECT 5000 RECORDS
# --------------------------------

if len(india_df) > 5000:

    india_df = india_df.sample(
        n=5000,
        random_state=42
    )

india_df = india_df.sort_values(
    by="event_date"
)

# --------------------------------
# 5. SAVE FINAL DATASET
# --------------------------------

output_file = folder / "project_events_5000.csv"

india_df.to_csv(
    output_file,
    index=False
)

print("\n================================")
print("INDIA DATASET CREATED")
print("================================")

print("Total Indian events:", len(india_df))
print("Output:", output_file)

print("\nFirst 10 records:")

print(
    india_df[
        ["event_id", "event_name", "magnitude",
         "latitude", "longitude", "event_date"]
    ].head(10).to_string(index=False)
)