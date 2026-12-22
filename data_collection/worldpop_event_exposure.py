import requests
import pandas as pd
import time
from pathlib import Path

# ==========================================
# 1. SETTINGS
# ==========================================

folder = Path(__file__).parent

input_file = folder / "project_events_5000.csv"
output_file = folder / "worldpop_event_exposure.csv"
failed_file = folder / "worldpop_failed_events.csv"

API_URL = "https://api.worldpop.org/v3/exposure"

YEAR = 2025
RADIUS_KM = 10

BATCH_SIZE = 20
REQUEST_DELAY = 2
MAX_RETRIES = 5

# ==========================================
# 2. LOAD INDIA EARTHQUAKE DATA
# ==========================================

print("\nLoading Indian earthquake dataset...")

events = pd.read_csv(input_file)

events["event_id"] = events["event_id"].astype(str)

events = events.dropna(
    subset=["event_id", "latitude", "longitude"]
)

events = events.drop_duplicates(
    subset=["event_id"]
)

print("Total Indian events:", len(events))

# ==========================================
# 3. LOAD PREVIOUSLY COLLECTED DATA
# ==========================================

if output_file.exists():

    old_data = pd.read_csv(output_file)

    old_data["event_id"] = (
        old_data["event_id"].astype(str)
    )

    # Keep only records belonging to our 769 events
    old_data = old_data[
        old_data["event_id"].isin(events["event_id"])
    ]

    old_data = old_data.drop_duplicates(
        subset=["event_id"],
        keep="last"
    )

    old_data.to_csv(output_file, index=False)

    completed_ids = set(old_data["event_id"])

else:

    completed_ids = set()

print("Previously collected:", len(completed_ids))

remaining_events = events[
    ~events["event_id"].isin(completed_ids)
].copy()

print("Remaining events:", len(remaining_events))

if remaining_events.empty:

    print("\nAll population exposure records are collected!")
    raise SystemExit

# ==========================================
# 4. CREATE API SESSION
# ==========================================

session = requests.Session()

session.headers.update({
    "User-Agent": "India-Disaster-Management-Project/1.0",
    "Content-Type": "application/json"
})

# ==========================================
# 5. WORLDPOP API FUNCTION
# ==========================================

def collect_exposure(batch):

    features = []

    for _, event in batch.iterrows():

        features.append({

            "type": "Feature",

            "id": str(event["event_id"]),

            "properties": {
                "event_name": str(
                    event.get("event_name", "")
                )
            },

            "geometry": {

                "type": "Point",

                "coordinates": [
                    float(event["longitude"]),
                    float(event["latitude"])
                ]

            }

        })

    payload = {

        "features": {

            "type": "FeatureCollection",

            "features": features

        },

        "radius_km": RADIUS_KM,

        "year": YEAR,

        "p": 1,

        "decay": "worldpop"

    }

    for attempt in range(MAX_RETRIES):

        try:

            response = session.post(
                API_URL,
                json=payload,
                timeout=180
            )

            # Handle rate limits
            if response.status_code == 429:

                retry_after = response.headers.get(
                    "Retry-After"
                )

                if retry_after and retry_after.isdigit():

                    wait_time = int(retry_after)

                else:

                    wait_time = min(
                        30 * (2 ** attempt),
                        300
                    )

                print(
                    f"Rate limit reached. "
                    f"Waiting {wait_time} seconds..."
                )

                time.sleep(wait_time)
                continue

            response.raise_for_status()

            data = response.json()

            if data.get("error"):

                raise ValueError(
                    str(data.get("error"))
                )

            api_features = data.get("features", [])

            records = []

            for item in api_features:

                records.append({

                    "event_id": str(item.get("id")),

                    "exposed_population": item.get(
                        "exposed_population"
                    ),

                    "population_within": item.get(
                        "population_within"
                    ),

                    "population_year": data.get(
                        "data_year", YEAR
                    ),

                    "exposure_radius_km": RADIUS_KM

                })

            if len(records) != len(batch):

                raise ValueError(
                    "Expected "
                    + str(len(batch))
                    + " results, received "
                    + str(len(records))
                )

            return records

        except requests.exceptions.RequestException as error:

            wait_time = min(
                15 * (2 ** attempt),
                300
            )

            print("API request error:", error)

            if attempt < MAX_RETRIES - 1:

                print(
                    "Retrying after",
                    wait_time,
                    "seconds..."
                )

                time.sleep(wait_time)

        except Exception as error:

            print("Processing error:", error)
            break

    return None

# ==========================================
# 6. COLLECT POPULATION EXPOSURE
# ==========================================

print("\nStarting WorldPop collection...\n")

successful = 0
failed = []

total = len(remaining_events)

for start in range(0, total, BATCH_SIZE):

    batch = remaining_events.iloc[
        start:start + BATCH_SIZE
    ]

    print(
        f"\nProcessing batch "
        f"{start // BATCH_SIZE + 1}"
    )

    records = collect_exposure(batch)

    if records is not None:

        new_df = pd.DataFrame(records)

        # Save each batch immediately
        new_df.to_csv(
            output_file,
            mode="a",
            header=not output_file.exists(),
            index=False
        )

        successful += len(new_df)

        print(
            "Successfully saved:",
            len(new_df)
        )

    else:

        print("Batch failed.")

        for event_id in batch["event_id"]:

            failed.append({
                "event_id": event_id
            })

    completed = min(start + len(batch), total)

    print(
        f"Progress: {completed}/{total}"
    )

    print(
        "New successful records:",
        successful
    )

    time.sleep(REQUEST_DELAY)

# ==========================================
# 7. SAVE FAILED EVENTS
# ==========================================

if failed:

    failed_df = pd.DataFrame(failed)

    if failed_file.exists():

        previous = pd.read_csv(failed_file)

        failed_df = pd.concat(
            [previous, failed_df],
            ignore_index=True
        )

    failed_df = failed_df.drop_duplicates(
        subset=["event_id"]
    )

    failed_df.to_csv(
        failed_file,
        index=False
    )

    print(
        "\nFailed events saved:",
        len(failed_df)
    )

# ==========================================
# 8. FINAL DATASET
# ==========================================

if output_file.exists():

    final_df = pd.read_csv(output_file)

    final_df["event_id"] = (
        final_df["event_id"].astype(str)
    )

    final_df = final_df.drop_duplicates(
        subset=["event_id"],
        keep="last"
    )

    final_df.to_csv(
        output_file,
        index=False
    )

    print("\n================================")
    print("WORLDPOP COLLECTION COMPLETED")
    print("================================")

    print(
        "Total exposure records:",
        len(final_df)
    )

    print(
        "Missing exposed population:",
        final_df["exposed_population"].isna().sum()
    )

    print(
        "Missing population within:",
        final_df["population_within"].isna().sum()
    )

    print("\nOutput:", output_file)

else:

    print("\nNo exposure records collected.")

session.close()

print("\nProgram finished.")