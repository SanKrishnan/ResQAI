import pandas as pd
from pathlib import Path

# ==========================================
# 1. FILE PATHS
# ==========================================

folder = Path(__file__).parent

events_file = folder / "project_events_5000.csv"
population_file = folder / "worldpop_event_exposure.csv"
weather_file = folder / "india_weather.csv"
infrastructure_file = folder / "india_infrastructure_local.csv"

csv_output = folder / "master_dataset.csv"
excel_output = folder / "master_dataset.xlsx"


# ==========================================
# 2. LOAD ALL DATASETS
# ==========================================

print("\n======================================")
print("CREATING INDIA EARTHQUAKE MASTER DATASET")
print("======================================")

print("\nLoading datasets...")

events = pd.read_csv(events_file)
population = pd.read_csv(population_file)
weather = pd.read_csv(weather_file)
infrastructure = pd.read_csv(infrastructure_file)

datasets = {
    "Events": events,
    "Population": population,
    "Weather": weather,
    "Infrastructure": infrastructure
}

for name, df in datasets.items():
    if "event_id" not in df.columns:
        raise ValueError(f"'event_id' missing in {name} dataset.")

    # Standardize IDs before merging
    df["event_id"] = df["event_id"].astype(str).str.strip()

    print(f"{name}: {len(df)} records")


# ==========================================
# 3. CHECK DUPLICATE EVENT IDs
# ==========================================

print("\nChecking duplicate event IDs...")

for name, df in datasets.items():

    duplicates = df["event_id"].duplicated().sum()

    print(f"{name} duplicate IDs: {duplicates}")

    if duplicates > 0:
        raise ValueError(
            f"Duplicate event IDs found in {name}. "
            "Please correct them before merging."
        )


# ==========================================
# 4. SELECT REQUIRED COLUMNS
# ==========================================

# Keep all original earthquake event columns
events_data = events.copy()

# Population exposure information
population_columns = [
    "event_id",
    "exposed_population",
    "population_within",
    "population_year",
    "exposure_radius_km"
]

# Weather information
weather_columns = [
    "event_id",
    "temperature",
    "wind_speed",
    "rainfall"
]

# Infrastructure information
infrastructure_columns = [
    "event_id",
    "hospital_count",
    "clinic_count",
    "school_count",
    "fire_station_count",
    "total_facilities",
    "radius_km"
]

for column in population_columns:
    if column not in population.columns:
        raise ValueError(f"Missing population column: {column}")

for column in weather_columns:
    if column not in weather.columns:
        raise ValueError(f"Missing weather column: {column}")

for column in infrastructure_columns:
    if column not in infrastructure.columns:
        raise ValueError(f"Missing infrastructure column: {column}")

population_data = population[population_columns].copy()
weather_data = weather[weather_columns].copy()
infrastructure_data = infrastructure[infrastructure_columns].copy()


# ==========================================
# 5. MERGE ALL DATASETS
# ==========================================

print("\nMerging datasets using event_id...")

master = events_data.merge(
    population_data,
    on="event_id",
    how="left",
    validate="one_to_one"
)

master = master.merge(
    weather_data,
    on="event_id",
    how="left",
    validate="one_to_one"
)

master = master.merge(
    infrastructure_data,
    on="event_id",
    how="left",
    validate="one_to_one"
)


# ==========================================
# 6. DATASET VALIDATION
# ==========================================

print("\n======================================")
print("MASTER DATASET VALIDATION")
print("======================================")

print("Original event records:", len(events))
print("Final master records:", len(master))

print("Total columns:", len(master.columns))

print("Duplicate event IDs:", master["event_id"].duplicated().sum())

if len(master) != len(events):
    raise ValueError("Master dataset record count does not match events.")

if master["event_id"].duplicated().any():
    raise ValueError("Duplicate event IDs found in master dataset.")

# Missing values
missing_values = master.isnull().sum()

missing_report = pd.DataFrame({
    "Column": missing_values.index,
    "Missing_Values": missing_values.values,
    "Missing_Percentage": (
        missing_values.values / len(master) * 100
    ).round(2)
})

print("\nMissing values by column:")

print(
    missing_report[
        missing_report["Missing_Values"] > 0
    ].to_string(index=False)
)


# ==========================================
# 7. CREATE DATA DICTIONARY
# ==========================================

data_dictionary = pd.DataFrame({

    "Column": master.columns,

    "Description": [
        "Original earthquake and event information"
        if col in events.columns
        else "WorldPop population exposure information"
        if col in population_columns
        else "Open-Meteo weather information"
        if col in weather_columns
        else "OpenStreetMap infrastructure information"
        for col in master.columns
    ]

})


# ==========================================
# 8. SAVE CSV FILE
# ==========================================

master.to_csv(
    csv_output,
    index=False,
    encoding="utf-8-sig"
)

print("\nCSV file saved:")
print(csv_output)


# ==========================================
# 9. SAVE EXCEL FILE
# ==========================================

with pd.ExcelWriter(excel_output, engine="openpyxl") as writer:

    master.to_excel(
        writer,
        sheet_name="Master Dataset",
        index=False
    )

    missing_report.to_excel(
        writer,
        sheet_name="Missing Values",
        index=False
    )

    data_dictionary.to_excel(
        writer,
        sheet_name="Data Dictionary",
        index=False
    )

print("\nExcel file saved:")
print(excel_output)


# ==========================================
# 10. FINAL REPORT
# ==========================================

print("\n======================================")
print("MASTER DATASET CREATED SUCCESSFULLY")
print("======================================")

print("Total earthquake records:", len(master))
print("Total dataset columns:", len(master.columns))

print("\nGenerated files:")

print("1. master_dataset.csv")
print("2. master_dataset.xlsx")

print("\nDataset preview:")

print(master.head())

print("\nAll tasks completed successfully!")
print("======================================")