from app.config import settings

url = settings.DATABASE_URL

print("URL prefix:", url.split("://")[0] if "://" in url else "Missing scheme")

print(
    "Correct format:",
    url.startswith("postgresql+psycopg2://")
)

print(
    "Duplicate DATABASE_URL:",
    "DATABASE_URL=" in url
)

print("URL length:", len(url))