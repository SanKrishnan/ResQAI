
import requests
import pandas as pd
from pathlib import Path
import time

# ---------------------------------------
# 1. SETTINGS
# ---------------------------------------

folder = Path(__file__).parent
output_file = folder / "disaster_events.csv"

url = "https://earthquake.usgs.gov/fdsnws/event/1/query"

TARGET_RECORDS = 10000
BATCH_SIZE = 2000

params = {
    "format": "geojson",
    "starttime": "1970-01-01",
    "endtime": "2026-11-14",

    # Approximate India bounding rectangle
    "minlatitude": 6,
    "maxlatitude": 37,
    "minlongitude": 68,
    "maxlongitude": 98,

    "minmagnitude": 1.0,
    "orderby": "time"
}

headers = {
    "User-Agent": "India-Disaster-Management-Student-Project/1.0"
}

# ---------------------------------------
# 2. COLLECT EVENTS IN BATCHES
# ---------------------------------------

all_records = []
seen_ids = set()

offset = 1

print("Starting USGS earthquake data collection...")
print("Target records:", TARGET_RECORDS)

while len(all_records) < TARGET_RECORDS:

    current_limit = min(
        BATCH_SIZE,
        TARGET_RECORDS - len(all_records)
    )

    request_params = params.copy()
    request_params["limit"] = current_limit
    request_params["offset"] = offset

    print(f"\nRequesting records from offset {offset}...")

    try:
        response = requests.get(
            url,
            params=request_params,
            headers=headers,
            timeout=120
        )

        response.raise_for_status()

        data = response.json()
        events = data.get("features", [])

        if not events:
            print("No more earthquake records available.")
            break

        new_records = 0

        for event in events:

            properties = event.get("properties", {})
            geometry = event.get("geometry") or {}
            coordinates = geometry.get("coordinates", [])

            if len(coordinates) < 2:
                continue

            event_id = event.get("id")

            if not event_id or event_id in seen_ids:
                continue

            seen_ids.add(event_id)

            longitude = coordinates[0]
            latitude = coordinates[1]

            depth = (
                coordinates[2]
                if len(coordinates) > 2
                else None
            )

            timestamp = properties.get("time")

            event_date = (
                pd.to_datetime(
                    timestamp,
                    unit="ms",
                    utc=True
                ).strftime("%Y-%m-%d")
                if timestamp is not None
                else None
            )

            record = {
                "event_id": event_id,
                "event_name": properties.get("place"),
                "event_type": properties.get("type"),
                "magnitude": properties.get("mag"),
                "magnitude_type": properties.get("magType"),
                "latitude": latitude,
                "longitude": longitude,
                "depth_km": depth,
                "event_date": event_date,
                "event_time_utc": timestamp,
                "event_url": properties.get("url")
            }

            all_records.append(record)
            new_records += 1

            if len(all_records) >= TARGET_RECORDS:
                break

        # Save progress after every batch
        df = pd.DataFrame(all_records)

        df.to_csv(
            output_file,
            index=False
        )

        print("New records:", new_records)
        print(
            "Total collected:",
            len(all_records),
            "/",
            TARGET_RECORDS
        )

        # Move to the next page
        offset += len(events)

        if len(events) < current_limit:
            print("Reached the end of available records.")
            break

        time.sleep(1)

    except requests.exceptions.RequestException as error:

        print("\nAPI request failed:", error)
        print("Previously collected records are saved.")
        break

    except Exception as error:

        print("\nUnexpected error:", error)
        print("Previously collected records are saved.")
        break

# ---------------------------------------
# 3. FINAL DATASET
# ---------------------------------------

df = pd.DataFrame(all_records)

if not df.empty:

    df = df.drop_duplicates(
        subset=["event_id"]
    )

    df = df.sort_values(
        by="event_date",
        ascending=False
    )

    df.to_csv(
        output_file,
        index=False
    )

    print("\n--------------------------------")
    print("USGS COLLECTION COMPLETED")
    print("--------------------------------")

    print("Total records:", len(df))
    print("Total columns:", len(df.columns))
    print("Saved file:", output_file)

    print("\nFirst 10 records:")
    print(df.head(10).to_string(index=False))

else:
    print("\nNo earthquake records were collected.")
