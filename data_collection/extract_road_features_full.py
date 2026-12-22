import pandas as pd
import geopandas as gpd
import numpy as np
import gc
import time
from pathlib import Path
from collections import Counter
from shapely.geometry import Point
from pyrosm import OSM

BASE_DIR = Path(__file__).resolve().parent

PBF_FILE = BASE_DIR / "india-261113.osm.pbf"
EVENT_FILE = BASE_DIR / "project_events_5000.csv"
OUTPUT_FILE = BASE_DIR / "india_road_features.csv"

GRID_SIZE = 0.5
GRID_BUFFER = 0.20
RADIUS_KM = 10
RADIUS_METRES = RADIUS_KM * 1000

# -----------------------------------
# LOAD EVENTS
# -----------------------------------

events = pd.read_csv(EVENT_FILE)

lat_col = "latitude" if "latitude" in events.columns else "lat"
lon_col = "longitude" if "longitude" in events.columns else "lon"

events["lat_grid"] = np.floor(
    events[lat_col] / GRID_SIZE
) * GRID_SIZE

events["lon_grid"] = np.floor(
    events[lon_col] / GRID_SIZE
) * GRID_SIZE

# -----------------------------------
# RESUME PREVIOUS WORK
# -----------------------------------

if OUTPUT_FILE.exists():

    existing = pd.read_csv(OUTPUT_FILE)

    completed_ids = set(
        existing["event_id"].astype(str)
    )

else:

    completed_ids = set()

print("INDIA ROAD FEATURE EXTRACTION")
print("=============================")
print("Total events:", len(events))
print("Already completed:", len(completed_ids))

# -----------------------------------
# PROCESS EACH GRID
# -----------------------------------

groups = events.groupby(["lat_grid", "lon_grid"])

total_groups = len(groups)

start_all = time.time()

for grid_number, (grid_key, group) in enumerate(
    groups, start=1
):

    pending = group[
        ~group["event_id"].astype(str).isin(completed_ids)
    ]

    if pending.empty:
        continue

    lat_grid, lon_grid = grid_key

    print("\n================================")
    print(f"GRID {grid_number}/{total_groups}")
    print("Events:", len(pending))
    print("================================")

    bbox = [
        float(lon_grid - GRID_BUFFER),
        float(lat_grid - GRID_BUFFER),
        float(lon_grid + GRID_SIZE + GRID_BUFFER),
        float(lat_grid + GRID_SIZE + GRID_BUFFER)
    ]

    try:

        # Extract roads once per grid
        osm = OSM(
            str(PBF_FILE),
            bounding_box=bbox,
            keep_metadata=False,
            engine="out_of_core",
            workers=1
        )

        nodes, roads = osm.get_network(
            network_type="driving",
            nodes=True
        )

        print("Road segments:", len(roads))
        print("Road nodes:", len(nodes))

        # -----------------------------------
        # PROJECT ROADS ONLY ONCE
        # -----------------------------------

        center_lon = lon_grid + GRID_SIZE / 2
        center_lat = lat_grid + GRID_SIZE / 2

        zone = int((center_lon + 180) // 6) + 1
        epsg = 32600 + zone

        projected_roads = roads.to_crs(epsg=epsg)
        projected_nodes = nodes.to_crs(epsg=epsg)

        # -----------------------------------
        # BUILD ROAD NODE DEGREE ONCE
        # -----------------------------------

        degree_counter = Counter()

        for u, v in zip(roads["u"], roads["v"]):

            if pd.notna(u):
                degree_counter[str(u)] += 1

            if pd.notna(v):
                degree_counter[str(v)] += 1

        # -----------------------------------
        # IDENTIFY MAJOR ROADS ONCE
        # -----------------------------------

        major_mask = projected_roads["highway"].astype(
            str
        ).str.lower().isin([
            "motorway",
            "trunk",
            "primary"
        ])

        major_roads = projected_roads[major_mask]

        # -----------------------------------
        # PROCESS EVENTS
        # -----------------------------------

        for _, event in pending.iterrows():

            event_id = str(event["event_id"])

            try:

                lat = float(event[lat_col])
                lon = float(event[lon_col])

                point = gpd.GeoSeries(
                    [Point(lon, lat)],
                    crs="EPSG:4326"
                ).to_crs(epsg=epsg).iloc[0]

                circle = point.buffer(RADIUS_METRES)

                area_km2 = np.pi * RADIUS_KM ** 2

                # ROAD DENSITY
                road_indexes = projected_roads.sindex.query(
                    circle,
                    predicate="intersects"
                )

                nearby_roads = projected_roads.iloc[
                    road_indexes
                ]

                clipped_length = nearby_roads.geometry.intersection(
                    circle
                ).length.sum()

                total_road_km = clipped_length / 1000

                road_density = total_road_km / area_km2

                # ROAD CONNECTIVITY
                node_indexes = projected_nodes.sindex.query(
                    circle,
                    predicate="intersects"
                )

                nearby_nodes = projected_nodes.iloc[
                    node_indexes
                ]

                junction_count = sum(
                    1
                    for node_id in nearby_nodes["id"]
                    if degree_counter.get(str(node_id), 0) >= 3
                )

                road_connectivity = (
                    junction_count / area_km2
                )

                # HIGHWAY DISTANCE
                highway_indexes = major_roads.sindex.query(
                    circle,
                    predicate="intersects"
                )

                nearby_highways = major_roads.iloc[
                    highway_indexes
                ]

                if len(nearby_highways) > 0:

                    highway_distance = (
                        nearby_highways.geometry.distance(point).min()
                        / 1000
                    )

                else:
                    highway_distance = np.nan

                # SAVE RESULT IMMEDIATELY
                result = pd.DataFrame([{
                    "event_id": event_id,
                    "road_density": road_density,
                    "road_connectivity": road_connectivity,
                    "highway_distance": highway_distance,
                    "road_junction_count": junction_count,
                    "total_road_length_km": total_road_km
                }])

                result.to_csv(
                    OUTPUT_FILE,
                    mode="a",
                    header=not OUTPUT_FILE.exists(),
                    index=False
                )

                completed_ids.add(event_id)

                print(
                    f"Saved event {event_id} | "
                    f"Completed: {len(completed_ids)}/769"
                )

            except Exception as error:

                print(
                    f"Event {event_id} failed: {error}"
                )

        del osm, roads, nodes
        del projected_roads, projected_nodes
        del major_roads

        gc.collect()

    except Exception as error:

        print("GRID EXTRACTION FAILED:", error)
        gc.collect()
        continue

# -----------------------------------
# FINAL SUMMARY
# -----------------------------------

print("\n================================")
print("EXTRACTION FINISHED")
print("================================")

if OUTPUT_FILE.exists():

    final_df = pd.read_csv(OUTPUT_FILE)

    print("Completed records:", len(final_df))
    print("\nMissing values:")
    print(final_df.isnull().sum())

    print("\nSaved file:", OUTPUT_FILE)

print(
    "Total processing time:",
    round((time.time() - start_all) / 60, 2),
    "minutes"
)