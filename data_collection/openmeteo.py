
import requests
import pandas as pd
from pathlib import Path

# Open-Meteo Historical Weather API
url = "https://archive-api.open-meteo.com/v1/archive"

# Example Chennai coordinates
latitude = 13.0827
longitude = 80.2707

# Example historical event date
event_date = "2025-11-10"

params = {
    "latitude": latitude,
    "longitude": longitude,
    "start_date": event_date,
    "end_date": event_date,
    "daily": [
        "temperature_2m_mean",
        "wind_speed_10m_max",
        "rain_sum"
    ],
    "temperature_unit": "celsius",
    "wind_speed_unit": "kmh",
    "precipitation_unit": "mm",
    "timezone": "Asia/Kolkata"
}

# Send API request
response = requests.get(url, params=params, timeout=30)
response.raise_for_status()

data = response.json()

if "daily" not in data:
    raise ValueError(f"Weather data unavailable: {data}")

# Extract daily weather values
weather = data["daily"]

df = pd.DataFrame({
    "event_date": weather["time"],
    "latitude": latitude,
    "longitude": longitude,
    "wind_speed": weather["wind_speed_10m_max"],
    "temperature": weather["temperature_2m_mean"],
    "rainfall": weather["rain_sum"]
})

# Save CSV in the same folder as this Python file
output_file = Path(__file__).parent / "openmeteo_data.csv"
df.to_csv(output_file, index=False)

print("\nOpen-Meteo Weather Data:")
print(df)

print("\nWeather dataset saved successfully!")
print("File location:", output_file)
