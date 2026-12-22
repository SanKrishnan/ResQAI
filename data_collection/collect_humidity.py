import pandas as pd
import requests
import time
from pathlib import Path

# =====================================
# 1. FILE PATHS
# =====================================

folder = Path(__file__).parent

events_file = folder / "project_events_5000.csv"

output_file = folder / "india_humidity.csv"

API_URL = "https://archive-api.open-meteo.com/v1/archive"


# =====================================
# 2. LOAD EVENTS
# =====================================

events = pd.read_csv(events_file)

events["event_date"] = pd.to_datetime(
    events["event_date"],
    errors="coerce",
    utc=True
).dt.strftime("%Y-%m-%d")

events = events.dropna(
    subset=["event_date", "latitude", "longitude"]
)

print("Total events:", len(events))


# =====================================
# 3. RESUME PREVIOUS PROGRESS
# =====================================

if output_file.exists():

    existing = pd.read_csv(output_file)

    completed_ids = set(
        existing["event_id"].astype(str)
    )

    records = existing.to_dict("records")

else:

    completed_ids = set()
    records = []


# =====================================
# 4. COLLECT HUMIDITY
# =====================================

session = requests.Session()

remaining = events[
    ~events["event_id"].astype(str).isin(completed_ids)
]

print("Remaining events:", len(remaining))

for index, (_, event) in enumerate(
    remaining.iterrows(), start=1
):

    try:

        params = {
            "latitude": float(event["latitude"]),
            "longitude": float(event["longitude"]),
            "start_date": event["event_date"],
            "end_date": event["event_date"],
            "daily": "relative_humidity_2m_mean",
            "timezone": "GMT"
        }

        response = session.get(
            API_URL,
            params=params,
            timeout=60
        )

        response.raise_for_status()

        data = response.json()

        humidity_values = data.get(
            "daily", {}
        ).get("relative_humidity_2m_mean", [])

        humidity = (
            humidity_values[0]
            if humidity_values
            else None
        )

        records.append({

            "event_id": str(event["event_id"]),

            "event_date": event["event_date"],

            "humidity": humidity

        })

        if index % 10 == 0:

            pd.DataFrame(records).to_csv(
                output_file,
                index=False,
                encoding="utf-8-sig"
            )

            print(
                f"Processed {index}/{len(remaining)}"
            )

        time.sleep(1.5)

    except Exception as error:

        print(
            "Error for event:",
            event["event_id"],
            error
        )

        time.sleep(5)


# =====================================
# 5. SAVE FINAL DATASET
# =====================================

humidity_df = pd.DataFrame(records)

humidity_df = humidity_df.drop_duplicates(
    subset=["event_id"],
    keep="last"
)

humidity_df.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("\n================================")
print("HUMIDITY COLLECTION COMPLETED")
print("================================")

print("Humidity records:", len(humidity_df))

print(
    "Missing humidity:",
    humidity_df["humidity"].isna().sum()
)

print("Output:", output_file)