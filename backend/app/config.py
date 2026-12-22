"""
app/config.py
─────────────
Loads all settings from the .env file using Pydantic BaseSettings.
Swap DATABASE_URL in .env to move from SQLite → PostgreSQL later.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # App
    APP_NAME: str = "AI-Powered Emergency Response Intelligence Platform"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
 
    # Database
    DATABASE_URL: str = "sqlite:///./disaster_management.db"

    # JWT
    JWT_SECRET_KEY: str = "change-me"
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # Development-only feature flags
    # Set ENABLE_TEST_ENDPOINTS=False in .env before deploying to production.
    ENABLE_TEST_ENDPOINTS: bool = True

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


# Single shared instance – import this everywhere
settings = Settings()
