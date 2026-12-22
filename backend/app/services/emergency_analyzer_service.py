"""
Emergency Response Analyzer Service

Analyzes historical earthquake events using:
- Magnitude and depth
- Population exposure
- Infrastructure availability
- Road accessibility
- Weather conditions

Severity scores are rule-based estimates, not validated predictions.
"""

import pandas as pd
from pathlib import Path


# ============================================================
# DATASET PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parents[2]

DATA_DIR = BASE_DIR / "data"

DATASET_PATH = DATA_DIR / "feature_engineered_dataset_final (1).csv"

ROAD_DATASET_PATH = DATA_DIR / "india_road_features.csv"


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def safe_float(value, default=None):
    """Convert a value to float safely."""

    if value is None or pd.isna(value):
        return default

    try:
        return float(value)
    except (ValueError, TypeError):
        return default


def safe_int(value, default=0):
    """Convert a value to integer safely."""

    if value is None or pd.isna(value):
        return default

    try:
        return int(float(value))
    except (ValueError, TypeError):
        return default


# ============================================================
# LOAD AND MERGE DATASETS
# ============================================================

def load_disaster_dataset():
    """Load disaster dataset and integrate available road data."""

    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Disaster dataset not found: {DATASET_PATH}"
        )

    if not ROAD_DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Road dataset not found: {ROAD_DATASET_PATH}"
        )

    df = pd.read_csv(DATASET_PATH)

    road_df = pd.read_csv(ROAD_DATASET_PATH)

    if df.empty:
        raise ValueError("Disaster dataset is empty.")

    if road_df.empty:
        raise ValueError("Road dataset is empty.")

    if "event_id" not in df.columns:
        raise ValueError(
            "Main dataset must contain event_id."
        )

    required_road_columns = [
        "event_id",
        "road_density",
        "road_connectivity",
        "highway_distance",
        "road_junction_count",
        "total_road_length_km"
    ]

    missing_columns = [
        column
        for column in required_road_columns
        if column not in road_df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Road dataset is missing columns: {missing_columns}"
        )

    # Normalize event IDs.
    df["event_id"] = (
        df["event_id"]
        .astype(str)
        .str.strip()
    )

    road_df["event_id"] = (
        road_df["event_id"]
        .astype(str)
        .str.strip()
    )

    # Check duplicate road event IDs.
    if road_df["event_id"].duplicated().any():
        raise ValueError(
            "Duplicate event IDs found in road dataset."
        )

    # Retain all available road measurements.
    road_df = road_df[required_road_columns].copy()

    road_columns = [
        "road_density",
        "road_connectivity",
        "highway_distance",
        "road_junction_count",
        "total_road_length_km"
    ]

    # Convert road measurements to numeric values.
    for column in road_columns:
        road_df[column] = pd.to_numeric(
            road_df[column],
            errors="coerce"
        )

    # Remove previously existing road columns to avoid
    # duplicate column names after merging.
    df = df.drop(
        columns=[
            column
            for column in road_columns
            if column in df.columns
        ],
        errors="ignore"
    )

    # Merge road data with the main disaster dataset.
    df = df.merge(
        road_df,
        on="event_id",
        how="left",
        validate="one_to_one"
    )

    print("\n========== ROAD DATA INTEGRATION ==========")

    print("Main disaster events:", len(df))
    print("Road dataset events:", len(road_df))

    matching_events = df["road_density"].notna().sum()

    print("Events with road density:", matching_events)

    print(
        "Events without road density:",
        len(df) - matching_events
    )

    print(
        "Road data coverage:",
        round(matching_events / len(df) * 100, 2),
        "%"
    )

    print("===========================================\n")

    return df


# ============================================================
# DATASET SUMMARY
# ============================================================

def get_dataset_summary():
    """Return basic dataset information."""

    df = load_disaster_dataset()

    return {
        "total_events": int(len(df)),

        "disaster_types": (
            df["event_type"]
            .value_counts()
            .to_dict()
        ),

        "minimum_magnitude": float(
            df["magnitude"].min()
        ),

        "maximum_magnitude": float(
            df["magnitude"].max()
        ),

        "population_year": int(
            df["population_year"].max()
        ),

        "exposure_radius_km": float(
            df["exposure_radius_km"].iloc[0]
        ),

        "road_data_events": int(
            df["road_density"].notna().sum()
        ),

        "road_data_coverage": round(
            df["road_density"].notna().sum()
            / len(df) * 100,
            2
        )
    }


# ============================================================
# EVENT ANALYSIS
# ============================================================

def analyze_event_row(event):
    """Analyze one disaster event."""

    magnitude = safe_float(event.get("magnitude"), 0)
    depth = safe_float(event.get("depth_km"), 0)

    exposed_population = safe_float(
        event.get("exposed_population"),
        0
    )

    # --------------------------------------------------------
    # 1. MAGNITUDE SCORE
    # --------------------------------------------------------

    if magnitude >= 6.0:
        magnitude_score = 100

    elif magnitude >= 5.0:
        magnitude_score = 75

    elif magnitude >= 4.0:
        magnitude_score = 50

    else:
        magnitude_score = 25

    # --------------------------------------------------------
    # 2. DEPTH SCORE
    # --------------------------------------------------------

    if depth <= 10:
        depth_score = 100

    elif depth <= 30:
        depth_score = 70

    elif depth <= 70:
        depth_score = 40

    else:
        depth_score = 20

    # --------------------------------------------------------
    # 3. POPULATION EXPOSURE SCORE
    # --------------------------------------------------------

    if exposed_population >= 100000:
        population_score = 100

    elif exposed_population >= 50000:
        population_score = 75

    elif exposed_population >= 10000:
        population_score = 50

    else:
        population_score = 25

    # --------------------------------------------------------
    # 4. IMPACT SCORE
    # --------------------------------------------------------

    impact_score = round(
        (magnitude_score * 0.45)
        + (depth_score * 0.25)
        + (population_score * 0.30),
        2
    )

    if impact_score >= 80:
        severity = "Critical"

    elif impact_score >= 60:
        severity = "High"

    elif impact_score >= 40:
        severity = "Moderate"

    else:
        severity = "Low"

    # --------------------------------------------------------
    # 5. INFRASTRUCTURE ANALYSIS
    # --------------------------------------------------------

    hospital_count = safe_int(
        event.get("hospital_count")
    )

    clinic_count = safe_int(
        event.get("clinic_count")
    )

    school_count = safe_int(
        event.get("school_count")
    )

    fire_station_count = safe_int(
        event.get("fire_station_count")
    )

    total_facilities = (
        hospital_count
        + clinic_count
        + school_count
        + fire_station_count
    )

    if total_facilities > 0:

        infrastructure_status = "Facilities identified"

        infrastructure_note = (
            "Some infrastructure facilities were identified "
            "in the available map dataset. Verify their actual "
            "availability and operational status."
        )

    else:

        infrastructure_status = "No facilities identified"

        infrastructure_note = (
            "No facilities were identified in the available "
            "map dataset. This does not confirm that facilities "
            "are absent in the real location."
        )

    infrastructure_analysis = {
        "hospital_count": hospital_count,
        "clinic_count": clinic_count,
        "school_count": school_count,
        "fire_station_count": fire_station_count,
        "total_facilities": total_facilities,
        "infrastructure_status": infrastructure_status,
        "assessment_note": infrastructure_note
    }

    # --------------------------------------------------------
    # 6. ROAD ACCESSIBILITY ANALYSIS
    # --------------------------------------------------------

    road_fields = [
        "road_density",
        "road_connectivity",
        "highway_distance",
        "road_junction_count",
        "total_road_length_km"
    ]

    road_analysis = {}

    available_road_metrics = 0

    for field in road_fields:

        value = safe_float(event.get(field))

        road_analysis[field] = value

        if value is not None:
            available_road_metrics += 1

    road_data_available = (
        available_road_metrics > 0
    )

    if available_road_metrics == len(road_fields):

        accessibility_status = (
            "Complete road data available"
        )

        accessibility_note = (
            "All five road measurements are available "
            "from the road dataset."
        )

    elif road_data_available:

        accessibility_status = (
            "Partial road data available"
        )

        accessibility_note = (
            f"{available_road_metrics} of "
            f"{len(road_fields)} road measurements "
            "are available. Missing measurements "
            "should be verified separately."
        )

    else:

        accessibility_status = (
            "Road data unavailable"
        )

        accessibility_note = (
            "No matching road measurements were found "
            "for this event in the available road dataset."
        )

    accessibility_analysis = {
        **road_analysis,

        "road_data_available": road_data_available,

        "available_road_metrics": available_road_metrics,

        "total_road_metrics": len(road_fields),

        "accessibility_status": accessibility_status,

        "assessment_note": accessibility_note
    }

    # --------------------------------------------------------
    # 7. WEATHER CONDITIONS ANALYSIS
    # --------------------------------------------------------

    weather_fields = [
        "temperature",
        "rainfall",
        "wind_speed",
        "humidity",
        "weather_score"
    ]

    weather_values = {}

    available_weather_metrics = 0

    for field in weather_fields:

        value = safe_float(event.get(field))

        weather_values[field] = value

        if value is not None:
            available_weather_metrics += 1

    weather_data_available = (
        available_weather_metrics > 0
    )

    if available_weather_metrics == 5:

        weather_status = (
            "Complete weather data available"
        )

        weather_note = (
            "All weather measurements are available in the "
            "historical dataset. These values provide contextual "
            "information and are not a validated disaster-risk prediction."
        )

    elif weather_data_available:

        weather_status = (
            "Partial weather data available"
        )

        weather_note = (
            "Some weather measurements are unavailable. "
            "Further verification is required."
        )

    else:

        weather_status = (
            "Weather data unavailable"
        )

        weather_note = (
            "No weather measurements are available for this event."
        )

    weather_analysis = {
        **weather_values,

        "weather_data_available": weather_data_available,

        "weather_status": weather_status,

        "assessment_note": weather_note
    }

    # --------------------------------------------------------
    # 8. RESPONSE RECOMMENDATIONS
    # --------------------------------------------------------

    recommendations = []

    if magnitude >= 5.0:

        recommendations.append(
            "Prioritize structural safety assessment."
        )

    if exposed_population >= 50000:

        recommendations.append(
            "Prioritize population assistance and evacuation planning."
        )

    if hospital_count == 0:

        recommendations.append(
            "No hospitals were identified in the available map dataset; "
            "verify actual nearby hospital availability."
        )

    if fire_station_count == 0:

        recommendations.append(
            "No fire stations were identified in the available map dataset; "
            "verify actual nearby fire and rescue services."
        )

    if not road_data_available:

        recommendations.append(
            "Verify road connectivity and emergency transport routes."
        )

    elif road_analysis["highway_distance"] is None:

        recommendations.append(
            "Nearest highway distance is unavailable; "
            "verify highway access separately."
        )

    if not weather_data_available:

        recommendations.append(
            "Verify weather conditions using an appropriate weather source."
        )

    if not recommendations:

        recommendations.append(
            "Continue monitoring and maintain emergency readiness."
        )

    # --------------------------------------------------------
    # 9. FINAL ANALYSIS RESPONSE
    # --------------------------------------------------------

    return {
        "event_id": str(event["event_id"]),

        "event_name": str(event["event_name"]),

        "event_type": str(event["event_type"]),

        "event_date": str(event["event_date"]),

        "magnitude": magnitude,

        "depth_km": depth,

        "latitude": safe_float(event.get("latitude"), 0),

        "longitude": safe_float(event.get("longitude"), 0),

        "exposed_population": exposed_population,

        "population_within": safe_float(
            event.get("population_within"),
            0
        ),

        "population_year": safe_int(
            event.get("population_year")
        ),

        "exposure_radius_km": safe_float(
            event.get("exposure_radius_km"),
            0
        ),

        "hospital_count": hospital_count,

        "clinic_count": clinic_count,

        "school_count": school_count,

        "fire_station_count": fire_station_count,

        "magnitude_score": magnitude_score,

        "depth_score": depth_score,

        "population_score": population_score,

        "impact_score": impact_score,

        "severity": severity,

        "road_analysis": road_analysis,

        "infrastructure_analysis": infrastructure_analysis,

        "accessibility_analysis": accessibility_analysis,

        "weather_analysis": weather_analysis,

        "recommendations": recommendations,

        "scoring_method": (
            "Rule-based estimate; not scientifically validated."
        )
    }


# ============================================================
# ANALYZE INDIVIDUAL EVENT
# ============================================================

def analyze_event(event_id):
    """Analyze an individual earthquake event."""

    df = load_disaster_dataset()

    event = df[
        df["event_id"] == str(event_id).strip()
    ]

    if event.empty:
        return None

    return analyze_event_row(event.iloc[0])


# ============================================================
# PRIORITIZED EVENTS
# ============================================================

def get_prioritized_events(limit=10):
    """Return events ranked by estimated impact score."""

    df = load_disaster_dataset()

    results = []

    for _, event in df.iterrows():

        analysis = analyze_event_row(event)

        results.append(analysis)

    results.sort(
        key=lambda item: item["impact_score"],
        reverse=True
    )

    return results[:limit]


# ============================================================
# DISASTER MAP LOCATIONS
# ============================================================

def get_disaster_map_locations():
    """
    Return all disaster events with coordinates and severity
    for displaying on the interactive map.
    """

    df = load_disaster_dataset()

    map_events = []

    for _, event in df.iterrows():

        analysis = analyze_event_row(event)

        map_events.append({
            "event_id": analysis["event_id"],

            "event_name": analysis["event_name"],

            "event_type": analysis["event_type"],

            "event_date": analysis["event_date"],

            "latitude": analysis["latitude"],

            "longitude": analysis["longitude"],

            "magnitude": analysis["magnitude"],

            "impact_score": analysis["impact_score"],

            "severity": analysis["severity"],

            "road_data_available": (
                analysis["accessibility_analysis"]
                ["road_data_available"]
            )
        })

    return {
        "total_events": len(map_events),

        "events": map_events
    }