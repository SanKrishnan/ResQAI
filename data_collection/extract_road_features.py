import pandas as pd
import numpy as np
import geopandas as gpd
from pathlib import Path
from pyrosm import OSM
from pyproj import CRS
from shapely.geometry import Point
import time

# ==========================================
# 1. FILE PATHS AND SETTINGS
# ==========================================

folder = Path(__file__).parent

pbf_file = folder / "india-261113.osm.pbf"
events_file = folder / "project_events_5000.csv"

output_file = folder / "india_road_features.csv"

RADIUS_KM = 10
RADIUS_M = RADIUS_KM * 1000

BUFFER_AREA_KM2 = np.pi * RADIUS_KM ** 2

MAJOR_HIGHWAYS = [
    "motorway",
    "trunk",
    "primary"
]

# ==========================================
# 2. CHECK FILES
# ==========================================

print("\n========================================")
print("INDIA ROAD NETWORK FEATURE EXTRACTION")
print("========================================")

if not pbf_file.exists():
    raise FileNotFoundError(
        f"OSM file not found: {pbf_file}"
    )

if not events_file.exists():
    raise FileNotFoundError(
        f"Event file not found: {events_file}"
    )

# ==========================================
# 3. LOAD EARTHQUAKE EVENTS
# ==========================================

events = pd.read_csv(events_file)

events = events.dropna(
    subset=["event_id", "latitude", "longitude"]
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

print("Earthquake events:", len(events))

# ==========================================
# 4. LOAD ROAD NETWORK FROM OSM
# ==========================================

print("\nReading India OSM road network...")
print("This may take some time.")

start_time = time.time()

osm = OSM(str(pbf_file))

roads = osm.get_network(
    network_type="driving"
)

if roads is None or roads.empty:
    raise ValueError("No road network found.")

if roads.crs is None:
    roads = roads.set_crs("EPSG:4326")

roads = roads.to_crs("EPSG:4326")

print("Total road segments:", len(roads))

# ==========================================
# 5. CHECK REQUIRED ROAD COLUMNS
# ==========================================

required = ["u", "v", "highway", "geometry"]

for col in required:
    if col not in roads.columns:
        raise ValueError(
            f"Required OSM road column missing: {col}"
        )

roads = roads.dropna(
    subset=["u", "v", "highway", "geometry"]
).copy()

roads = roads[
    roads.geometry.notna()
    & ~roads.geometry.is_empty
].copy()

# ==========================================
# 6. CALCULATE ROAD NODE DEGREES
# ==========================================

print("\nCalculating road connectivity...")

# Each road segment connects two nodes.
# A node with degree >= 3 is used as an
# approximate road intersection.

u_nodes = roads["u"].astype(str)
v_nodes = roads["v"].astype(str)

all_nodes = pd.concat(
    [u_nodes, v_nodes],
    ignore_index=True
)

node_degrees = all_nodes.value_counts()

intersection_nodes = set(
    node_degrees[node_degrees >= 3].index
)

print(
    "Road network nodes with degree >= 3:",
    len(intersection_nodes)
)

# Get coordinates of road endpoints.
# The first coordinate corresponds to u
# and the last coordinate corresponds to v.

node_coordinates = {}

for row in roads[
    ["u", "v", "geometry"]
].itertuples(index=False):

    u, v, geom = row

    if geom.geom_type == "LineString":

        coords = list(geom.coords)

    elif geom.geom_type == "MultiLineString":

        parts = list(geom.geoms)

        coords = (
            list(parts[0].coords)
            + list(parts[-1].coords)
        )

    else:
        continue

    if len(coords) < 2:
        continue

    node_coordinates.setdefault(
        str(u), coords[0]
    )

    node_coordinates.setdefault(
        str(v), coords[-1]
    )

intersection_ids = [
    node for node in intersection_nodes
    if node in node_coordinates
]

intersection_lons = np.array([
    node_coordinates[node][0]
    for node in intersection_ids
])

intersection_lats = np.array([
    node_coordinates[node][1]
    for node in intersection_ids
])

# ==========================================
# 7. PREPARE ROAD BOUNDING BOXES
# ==========================================

print("\nPreparing road spatial index...")

road_bounds = roads.geometry.bounds

minx = road_bounds["minx"].to_numpy()
miny = road_bounds["miny"].to_numpy()
maxx = road_bounds["maxx"].to_numpy()
maxy = road_bounds["maxy"].to_numpy()

road_highways = roads["highway"].astype(str).to_numpy()

road_geometries = roads.geometry.to_numpy()

# ==========================================
# 8. DISTANCE FUNCTION
# ==========================================

def haversine_distance(lat1, lon1, lat2, lon2):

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

    return 2 * earth_radius * np.arcsin(
        np.sqrt(a)
    )

# ==========================================
# 9. PROCESS EACH EARTHQUAKE
# ==========================================

records = []

total = len(events)

print("\nCalculating road features...")

for index, event in enumerate(
    events.itertuples(index=False),
    start=1
):

    event_id = event.event_id

    lat = float(event.latitude)
    lon = float(event.longitude)

    # Approximate bounding box around 10 km
    lat_margin = RADIUS_KM / 110.574

    lon_margin = RADIUS_KM / (
        111.320 * max(
            abs(np.cos(np.radians(lat))),
            0.01
        )
    )

    # Candidate road segments
    candidate_mask = (
        (maxx >= lon - lon_margin)
        & (minx <= lon + lon_margin)
        & (maxy >= lat - lat_margin)
        & (miny <= lat + lat_margin)
    )

    candidate_indices = np.where(
        candidate_mask
    )[0]

    candidate_roads = roads.iloc[
        candidate_indices
    ].copy()

    # Local projection for accurate distances
    local_crs = CRS.from_proj4(
        f"+proj=aeqd +lat_0={lat} "
        f"+lon_0={lon} +datum=WGS84 "
        "+units=m +no_defs"
    )

    point = gpd.GeoSeries(
        [Point(lon, lat)],
        crs="EPSG:4326"
    ).to_crs(local_crs).iloc[0]

    buffer = point.buffer(RADIUS_M)

    # ======================================
    # ROAD DENSITY
    # ======================================

    if not candidate_roads.empty:

        projected_roads = candidate_roads.to_crs(
            local_crs
        )

        clipped_roads = projected_roads.geometry.intersection(
            buffer
        )

        total_road_length_km = (
            clipped_roads.length.sum() / 1000
        )

    else:

        total_road_length_km = 0

    road_density = (
        total_road_length_km / BUFFER_AREA_KM2
    )

    # ======================================
    # ROAD CONNECTIVITY
    # ======================================

    node_mask = (
        (intersection_lats >= lat - lat_margin)
        & (intersection_lats <= lat + lat_margin)
        & (intersection_lons >= lon - lon_margin)
        & (intersection_lons <= lon + lon_margin)
    )

    nearby_node_lats = intersection_lats[node_mask]
    nearby_node_lons = intersection_lons[node_mask]

    if len(nearby_node_lats) > 0:

        node_distances = haversine_distance(
            lat,
            lon,
            nearby_node_lats,
            nearby_node_lons
        )

        nearby_intersections = int(
            np.sum(node_distances <= RADIUS_KM)
        )

    else:

        nearby_intersections = 0

    road_connectivity = (
        nearby_intersections / BUFFER_AREA_KM2
    )

    # ======================================
    # HIGHWAY DISTANCE
    # ======================================

    major_mask = np.isin(
        road_highways[candidate_indices],
        MAJOR_HIGHWAYS
    )

    major_indices = candidate_indices[major_mask]

    if len(major_indices) > 0:

        major_roads = roads.iloc[
            major_indices
        ].to_crs(local_crs)

        highway_distances = (
            major_roads.geometry.distance(point)
        )

        highway_distance = (
            highway_distances.min() / 1000
        )

    else:

        highway_distance = np.nan

    # ======================================
    # SAVE EVENT FEATURES
    # ======================================

    records.append({

        "event_id": event_id,

        "road_length_km": round(
            float(total_road_length_km), 4
        ),

        "road_density": round(
            float(road_density), 6
        ),

        "nearby_intersections": nearby_intersections,

        "road_connectivity": round(
            float(road_connectivity), 6
        ),

        "highway_distance": (
            round(float(highway_distance), 4)
            if pd.notna(highway_distance)
            else np.nan
        )

    })

    # Save progress every 25 events
    if index % 25 == 0 or index == total:

        pd.DataFrame(records).to_csv(
            output_file,
            index=False,
            encoding="utf-8-sig"
        )

        print(
            f"Processed {index}/{total} events"
        )

# ==========================================
# 10. SAVE FINAL DATASET
# ==========================================

result = pd.DataFrame(records)

result.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

# ==========================================
# 11. FINAL REPORT
# ==========================================

elapsed = (time.time() - start_time) / 60

print("\n========================================")
print("ROAD FEATURE EXTRACTION COMPLETED")
print("========================================")

print("Events processed:", len(result))

print(
    "Missing road density:",
    result["road_density"].isna().sum()
)

print(
    "Missing road connectivity:",
    result["road_connectivity"].isna().sum()
)

print(
    "Missing highway distance:",
    result["highway_distance"].isna().sum()
)

print("\nAverage road density:",
      result["road_density"].mean())

print("\nAverage road connectivity:",
      result["road_connectivity"].mean())

print("\nAverage highway distance:",
      result["highway_distance"].mean())

print("\nOutput file:", output_file)

print("Processing time:", round(elapsed, 2), "minutes")

print("\nAll road feature calculations completed!")
print("========================================")