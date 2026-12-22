import requests
import pandas as pd

url = "https://api.worldpop.org/v3/population"

payload = {
    "geojson": {
        "type": "Polygon",
        "coordinates": [[
            [80.15, 12.90],
            [80.35, 12.90],
            [80.35, 13.15],
            [80.15, 13.15],
            [80.15, 12.90]
        ]]
    },
    "year": 2025
}

response = requests.post(url, json=payload)
data = response.json()

print("WorldPop Data:")
print(data)

# Extract population information
result = data

df = pd.DataFrame([{
    "total_population": result["total_population"],
    "area_km2": result["area_km2"],
    "population_density": result["population_density"],
    "data_year": result["data_year"]
}])

# Save CSV
df.to_csv("worldpop_data.csv", index=False)

print("WorldPop dataset saved successfully!")