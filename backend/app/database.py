"""
app/database.py
───────────────
SQLAlchemy engine and session setup.
Reads DATABASE_URL from config so swapping SQLite → PostgreSQL
only requires changing the .env file.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import settings

# SQLite needs connect_args={"check_same_thread": False}
# PostgreSQL ignores it, so it is safe to include unconditionally.
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args["check_same_thread"] = False

engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    echo=settings.DEBUG,  # logs SQL when DEBUG=True
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """All SQLAlchemy models inherit from this."""
    pass


def get_db():
    """
    FastAPI dependency that yields a database session per request
    and always closes it on completion.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
