import pandas as pd
from pathlib import Path

# =====================================
# FILE PATHS
# =====================================

BASE_DIR = Path(__file__).resolve().parent

MASTER_FILE = BASE_DIR / "master_dataset.csv"
HUMIDITY_FILE = BASE_DIR / "india_humidity.csv"

OUTPUT_CSV = BASE_DIR / "master_dataset.csv"
OUTPUT_EXCEL = BASE_DIR / "master_dataset_updated.xlsx"

print("UPDATING MASTER DATASET")
print("=======================")

# =====================================
# 1. LOAD DATASETS
# =====================================

if not MASTER_FILE.exists():
    raise FileNotFoundError("master_dataset.csv not found")

if not HUMIDITY_FILE.exists():
    raise FileNotFoundError("india_humidity.csv not found")

master = pd.read_csv(MASTER_FILE)
humidity = pd.read_csv(HUMIDITY_FILE)

print("Existing master records:", len(master))
print("Humidity records:", len(humidity))

# =====================================
# 2. VALIDATE EVENT IDs
# =====================================

required_columns = ["event_id"]

for column in required_columns:
    if column not in master.columns:
        raise ValueError(f"{column} missing from master dataset")

    if column not in humidity.columns:
        raise ValueError(f"{column} missing from humidity dataset")

if "humidity" not in humidity.columns:
    raise ValueError("humidity column missing from humidity dataset")

master["event_id"] = master["event_id"].astype(str)
humidity["event_id"] = humidity["event_id"].astype(str)

if master["event_id"].duplicated().any():
    raise ValueError("Duplicate event IDs in master dataset")

if humidity["event_id"].duplicated().any():
    raise ValueError("Duplicate event IDs in humidity dataset")

# =====================================
# 3. REMOVE OLD HUMIDITY COLUMN
# =====================================

if "humidity" in master.columns:
    master = master.drop(columns=["humidity"])

# =====================================
# 4. MERGE HUMIDITY DATA
# =====================================

updated_master = master.merge(
    humidity[["event_id", "humidity"]],
    on="event_id",
    how="left",
    validate="one_to_one"
)

# =====================================
# 5. VALIDATE MERGED DATA
# =====================================

print("\nMERGE VALIDATION")
print("================")

print("Final records:", len(updated_master))
print("Total columns:", len(updated_master.columns))
print(
    "Missing humidity:",
    updated_master["humidity"].isna().sum()
)

if len(updated_master) != len(master):
    raise ValueError("Record count changed after merging")

if updated_master["humidity"].isna().any():
    print("WARNING: Some humidity values are missing.")

# =====================================
# 6. SAVE UPDATED CSV
# =====================================

updated_master.to_csv(
    OUTPUT_CSV,
    index=False
)

print("\nCSV saved successfully.")

# =====================================
# 7. CREATE UPDATED EXCEL FILE
# =====================================

missing_values = updated_master.isnull().sum().reset_index()

missing_values.columns = [
    "Column",
    "Missing Values"
]

data_dictionary = pd.DataFrame({
    "Column Name": updated_master.columns,
    "Description": [
        "Earthquake event identifier" if col == "event_id"
        else "Collected or calculated dataset feature"
        for col in updated_master.columns
    ]
})

with pd.ExcelWriter(
    OUTPUT_EXCEL,
    engine="openpyxl"
) as writer:

    updated_master.to_excel(
        writer,
        sheet_name="Master Dataset",
        index=False
    )

    missing_values.to_excel(
        writer,
        sheet_name="Missing Values",
        index=False
    )

    data_dictionary.to_excel(
        writer,
        sheet_name="Data Dictionary",
        index=False
    )

# =====================================
# 8. FINAL SUMMARY
# =====================================

print("\n====================================")
print("MASTER DATASET UPDATED SUCCESSFULLY")
print("====================================")

print("Total records:", len(updated_master))
print("Total columns:", len(updated_master.columns))

print("\nMissing values:")
print(updated_master.isnull().sum())

print("\nOutput files:")
print("1.", OUTPUT_CSV)
print("2.", OUTPUT_EXCEL)

print("\nDataset preview:")
print(updated_master.head())

print("\nFinal dataset shape:", updated_master.shape)

print("\nALL TASKS COMPLETED!")