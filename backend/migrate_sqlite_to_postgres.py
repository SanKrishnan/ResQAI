import sqlite3
from sqlalchemy import create_engine, select, func, inspect
from app.database import Base, engine as postgres_engine
import app.models

# Existing SQLite database
sqlite_engine = create_engine(
    "sqlite:///./disaster_management.db"
)

print("\n========== DATABASE MIGRATION ==========\n")

# Get all registered models in foreign-key dependency order
tables = Base.metadata.sorted_tables

# Step 1: Check source SQLite records
source_counts = {}

with sqlite_engine.connect() as source:
    for table in tables:
        count = source.execute(
            select(func.count()).select_from(table)
        ).scalar_one()

        source_counts[table.name] = count
        print(f"SQLite - {table.name}: {count} records")

# Step 2: Check PostgreSQL destination
existing_tables = inspect(postgres_engine).get_table_names()

for table in tables:
    if table.name in existing_tables:
        with postgres_engine.connect() as destination:
            count = destination.execute(
                select(func.count()).select_from(table)
            ).scalar_one()

            if count > 0:
                raise RuntimeError(
                    f"Migration stopped: PostgreSQL table "
                    f"{table.name} already contains {count} records."
                )

# Step 3: Create PostgreSQL tables
Base.metadata.create_all(bind=postgres_engine)

print("\nPostgreSQL tables created successfully.")

# Step 4: Copy SQLite records to PostgreSQL
with sqlite_engine.connect() as source:
    with postgres_engine.begin() as destination:

        for table in tables:
            rows = source.execute(
                select(table)
            ).mappings().all()

            if rows:
                destination.execute(
                    table.insert(),
                    [dict(row) for row in rows]
                )

            print(
                f"Migrated {table.name}: "
                f"{len(rows)} records"
            )

        # Step 5: Verify destination counts
        print("\n========== VERIFICATION ==========\n")

        for table in tables:
            destination_count = destination.execute(
                select(func.count()).select_from(table)
            ).scalar_one()

            expected_count = source_counts[table.name]

            print(
                f"{table.name}: "
                f"{destination_count}/{expected_count}"
            )

            if destination_count != expected_count:
                raise RuntimeError(
                    f"Record count mismatch in {table.name}"
                )

print("\nSUCCESS: All records migrated and verified!")
