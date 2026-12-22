import requests
import pandas as pd
import time
from pathlib import Path

# ==========================================
# 1. SETTINGS
# ==========================================

folder = Path(__file__).parent

input_file = folder / "project_events_5000.csv"
output_file = folder / "india_weather.csv"
failed_file = folder / "india_weather_failed.csv"

API_URL = "https://archive-api.open-meteo.com/v1/archive"

BATCH_SIZE = 20
MAX_RETRIES = 6
REQUEST_DELAY = 5

# ==========================================
# 2. LOAD INDIAN EARTHQUAKE DATA
# ==========================================

print("\nLoading Indian earthquake dataset...")

events = pd.read_csv(input_file)

events["event_id"] = events["event_id"].astype(str)

events["event_date"] = pd.to_datetime(
    events["event_date"],
    errors="coerce"
).dt.strftime("%Y-%m-%d")

events = events.dropna(
    subset=[
        "event_id",
        "latitude",
        "longitude",
        "event_date"
    ]
)

events = events[
    events["latitude"].between(-90, 90) &
    events["longitude"].between(-180, 180)
].copy()

events = events.drop_duplicates(
    subset=["event_id"]
)

valid_ids = set(events["event_id"])

print("Total Indian events:", len(events))

# ==========================================
# 3. LOAD AND CLEAN EXISTING WEATHER DATA
# ==========================================

completed_ids = set()

if output_file.exists():

    print("\nChecking previously collected weather data...")

    old_data = pd.read_csv(output_file)

    old_data["event_id"] = old_data["event_id"].astype(str)

    # Retain only events in the Indian dataset
    old_data = old_data[
        old_data["event_id"].isin(valid_ids)
    ].copy()

    # Remove duplicate records
    old_data = old_data.drop_duplicates(
        subset=["event_id"],
        keep="last"
    )

    # Save cleaned existing data
    old_data.to_csv(
        output_file,
        index=False
    )

    # Retry records with missing weather values
    complete_data = old_data.dropna(
        subset=[
            "temperature",
            "wind_speed",
            "rainfall"
        ]
    )

    completed_ids = set(
        complete_data["event_id"]
    )

    print("Existing Indian weather records:", len(old_data))

    print("Complete weather records:", len(completed_ids))

else:

    print("No previous weather file found.")

# Select only events without complete weather records
remaining_events = events[
    ~events["event_id"].isin(completed_ids)
].copy()

print("\nRemaining events:", len(remaining_events))

if remaining_events.empty:

    print("\nAll Indian weather records are already collected!")
    raise SystemExit

# ==========================================
# 4. CREATE API SESSION
# ==========================================

session = requests.Session()

session.headers.update({
    "User-Agent": "India-Disaster-Management-Project/1.0"
})

# ==========================================
# 5. WEATHER COLLECTION FUNCTION
# ==========================================

def collect_weather(event_date, batch):

    latitudes = ",".join(
        str(round(float(x), 4))
        for x in batch["latitude"]
    )

    longitudes = ",".join(
        str(round(float(x), 4))
        for x in batch["longitude"]
    )

    params = {
        "latitude": latitudes,
        "longitude": longitudes,
        "start_date": event_date,
        "end_date": event_date,
        "daily": (
            "temperature_2m_mean,"
            "wind_speed_10m_max,"
            "rain_sum"
        ),
        "timezone": "GMT",
        "temperature_unit": "celsius",
        "wind_speed_unit": "kmh",
        "precipitation_unit": "mm"
    }

    for attempt in range(MAX_RETRIES):

        try:

            response = session.get(
                API_URL,
                params=params,
                timeout=120
            )

            # Handle API rate limits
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

            if isinstance(data, dict):

                locations = [data]

            else:

                locations = data

            if len(locations) != len(batch):

                raise ValueError(
                    "Weather location count mismatch"
                )

            records = []

            for (_, event), weather in zip(
                batch.iterrows(),
                locations
            ):

                daily = weather.get("daily", {})

                def get_value(key):

                    values = daily.get(key, [])

                    if values and values[0] is not None:
                        return values[0]

                    return None

                records.append({

                    "event_id": event["event_id"],

                    "event_date": event_date,

                    "latitude": event["latitude"],

                    "longitude": event["longitude"],

                    "temperature": get_value(
                        "temperature_2m_mean"
                    ),

                    "wind_speed": get_value(
                        "wind_speed_10m_max"
                    ),

                    "rainfall": get_value(
                        "rain_sum"
                    )

                })

            return records

        except requests.exceptions.RequestException as error:

            wait_time = min(
                15 * (2 ** attempt),
                300
            )

            print("\nAPI request error:", error)

            if attempt < MAX_RETRIES - 1:

                print(
                    f"Retrying after {wait_time} seconds..."
                )

                time.sleep(wait_time)

        except Exception as error:

            print("\nProcessing error:", error)
            break

    return None

# ==========================================
# 6. COLLECT WEATHER DATA
# ==========================================

print("\nStarting India-wide weather collection...")

successful = 0
failed = []

processed = 0
total_events = len(remaining_events)

for event_date, daily_events in remaining_events.groupby(
    "event_date",
    sort=True
):

    daily_events = daily_events.reset_index(drop=True)

    for start in range(
        0,
        len(daily_events),
        BATCH_SIZE
    ):

        batch = daily_events.iloc[
            start:start + BATCH_SIZE
        ]

        print(
            f"\nDate: {event_date} | "
            f"Batch size: {len(batch)}"
        )

        records = collect_weather(
            event_date,
            batch
        )

        if records is not None:

            new_df = pd.DataFrame(records)

            # Save immediately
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

            # Remove old failed entries for successful IDs
            successful_ids = set(new_df["event_id"])

            failed = [
                item for item in failed
                if item["event_id"] not in successful_ids
            ]

        else:

            for event_id in batch["event_id"]:

                failed.append({
                    "event_id": event_id,
                    "event_date": event_date
                })

            print("Batch failed. Will retry on next run.")

        processed += len(batch)

        print(
            f"Progress: {processed}/{total_events}"
        )

        print(
            f"New successful records: {successful}"
        )

        time.sleep(REQUEST_DELAY)

# ==========================================
# 7. SAVE FAILED RECORDS
# ==========================================

if failed:

    failed_df = pd.DataFrame(failed)

    failed_df = failed_df.drop_duplicates(
        subset=["event_id"]
    )

    failed_df.to_csv(
        failed_file,
        index=False
    )

    print(
        "\nFailed event records:",
        len(failed_df)
    )

else:

    # Remove old failure file if all records succeeded
    if failed_file.exists():
        failed_file.unlink()

    print("\nNo failed requests!")

# ==========================================
# 8. FINAL CLEANUP
# ==========================================

if output_file.exists():

    final_df = pd.read_csv(output_file)

    final_df["event_id"] = (
        final_df["event_id"].astype(str)
    )

    # Keep only the 769 Indian event IDs
    final_df = final_df[
        final_df["event_id"].isin(valid_ids)
    ]

    final_df = final_df.drop_duplicates(
        subset=["event_id"],
        keep="last"
    )

    final_df.to_csv(
        output_file,
        index=False
    )

    print("\n================================")
    print("INDIA WEATHER COLLECTION COMPLETED")
    print("================================")

    print("Indian earthquake events:", len(events))

    print("Weather records:", len(final_df))

    print(
        "Missing temperature:",
        final_df["temperature"].isna().sum()
    )

    print(
        "Missing wind speed:",
        final_df["wind_speed"].isna().sum()
    )

    print(
        "Missing rainfall:",
        final_df["rainfall"].isna().sum()
    )

    print("Output:", output_file)

else:

    print("\nNo weather records collected.")

session.close()

print("\nProgram finished.")