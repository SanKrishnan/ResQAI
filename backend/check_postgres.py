from sqlalchemy import text
from app.database import engine

try:
    with engine.begin() as connection:

        # Add role column if it doesn't already exist
        connection.execute(text("""
            ALTER TABLE users
            ADD COLUMN IF NOT EXISTS role
            VARCHAR(20) NOT NULL DEFAULT 'user'
        """))

        print("SUCCESS: Role column added to PostgreSQL!")

        # Check whether your account exists
        result = connection.execute(
            text("""
                SELECT id, full_name, email, role
                FROM users
                WHERE email = :email
            """),
            {"email": "lavanya03@gmail.com"}
        ).fetchone()

        if result:
            print("\nAccount found:")
            print(result)

            # Promote your account to Admin
            connection.execute(
                text("""
                    UPDATE users
                    SET role = 'admin'
                    WHERE email = :email
                """),
                {"email": "lavanya03@gmail.com"}
            )

            print("\nSUCCESS: Account promoted to Admin!")

        else:
            print("\nAccount not found in PostgreSQL.")
            print("No account was promoted.")

    # Verify the changes
    with engine.connect() as connection:
        result = connection.execute(
            text("""
                SELECT full_name, email, role
                FROM users
                WHERE email = :email
            """),
            {"email": "lavanya03@gmail.com"}
        ).fetchone()

        print("\nFinal Account Details:")
        print(result)

except Exception as error:
    print("Database operation failed:", error)

finally:
    engine.dispose()