import pandas as pd
import numpy as np
from pathlib import Path
import math

# =====================================
# FILE PATHS
# =====================================

BASE_DIR = Path(__file__).resolve().parent

INPUT_FILE = BASE_DIR / "master_dataset.csv"

OUTPUT_CSV = BASE_DIR / "feature_engineered_dataset.csv"
OUTPUT_EXCEL = BASE_DIR / "feature_engineered_dataset.xlsx"

print("FEATURE ENGINEERING")
print("===================")

# =====================================
# 1. LOAD MASTER DATASET
# =====================================

if not INPUT_FILE.exists():
    raise FileNotFoundError("master_dataset.csv not found")

df = pd.read_csv(INPUT_FILE)

print("Total records:", len(df))
print("Available columns:", df.columns.tolist())

# =====================================
# 2. POPULATION DENSITY
# =====================================

if "population_within" in df.columns:

    radius_km = 10

    area_km2 = math.pi * radius_km ** 2

    df["population_density"] = (
        df["population_within"] / area_km2
    )

    print("\nPopulation density calculated.")

else:
    print("\nPopulation density skipped: population_within missing.")

# =====================================
# 3. WEATHER SCORE
# =====================================

weather_columns = [
    "rainfall",
    "wind_speed",
    "humidity"
]

if all(col in df.columns for col in weather_columns):

    df["weather_score"] = (
        0.5 * df["rainfall"]
        + 0.3 * df["wind_speed"]
        + 0.2 * df["humidity"]
    )

    print("Weather score calculated.")

else:
    print("Weather score skipped: required columns missing.")

# =====================================
# 4. INFRASTRUCTURE SCORE
# =====================================

infrastructure_columns = [
    "hospital_count",
    "clinic_count",
    "fire_station_count",
    "school_count"
]

if all(col in df.columns for col in infrastructure_columns):

    df["infrastructure_score"] = (
        0.4 * df["hospital_count"]
        + 0.3 * df["clinic_count"]
        + 0.2 * df["fire_station_count"]
        + 0.1 * df["school_count"]
    )

    print("Infrastructure score calculated.")

else:
    print("Infrastructure score skipped: required columns missing.")

# =====================================
# 5. ACCESSIBILITY SCORE
# =====================================

accessibility_columns = [
    "road_density",
    "road_connectivity",
    "highway_distance"
]

if all(col in df.columns for col in accessibility_columns):

    df["accessibility_score"] = (
        0.5 * df["road_density"]
        + 0.3 * df["road_connectivity"]
        - 0.2 * df["highway_distance"]
    )

    print("Accessibility score calculated.")

else:
    print("Accessibility score pending road features.")

# =====================================
# 6. VULNERABILITY SCORE
# =====================================

vulnerability_columns = [
    "population_density",
    "infrastructure_score",
    "accessibility_score"
]

if all(col in df.columns for col in vulnerability_columns):

    df["vulnerability_score"] = (
        0.5 * df["population_density"]
        - 0.3 * df["infrastructure_score"]
        - 0.2 * df["accessibility_score"]
    )

    print("Vulnerability score calculated.")

else:
    print("Vulnerability score pending required features.")

# =====================================
# 7. SAVE CSV
# =====================================

df.to_csv(OUTPUT_CSV, index=False)

# =====================================
# 8. SAVE EXCEL
# =====================================

missing_values = df.isnull().sum().reset_index()
missing_values.columns = ["Column", "Missing Values"]

with pd.ExcelWriter(OUTPUT_EXCEL, engine="openpyxl") as writer:

    df.to_excel(
        writer,
        sheet_name="Feature Engineered Data",
        index=False
    )

    missing_values.to_excel(
        writer,
        sheet_name="Missing Values",
        index=False
    )

# =====================================
# 9. FINAL SUMMARY
# =====================================

print("\n================================")
print("FEATURE ENGINEERING COMPLETED")
print("================================")

print("Total records:", len(df))
print("Total columns:", len(df.columns))

print("\nCalculated feature columns:")

for col in [
    "population_density",
    "weather_score",
    "infrastructure_score",
    "accessibility_score",
    "vulnerability_score"
]:

    if col in df.columns:
        print(f"{col}: AVAILABLE")

    else:
        print(f"{col}: PENDING")

print("\nFeature preview:")

available_features = [
    col for col in [
        "population_density",
        "weather_score",
        "infrastructure_score",
        "accessibility_score",
        "vulnerability_score"
    ]
    if col in df.columns
]

print(df[available_features].head())

print("\nCSV:", OUTPUT_CSV)
print("Excel:", OUTPUT_EXCEL)

print("\nALL TASKS COMPLETED!")