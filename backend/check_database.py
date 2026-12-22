import sqlite3
import shutil
import os

DB_PATH = "disaster_management.db"
BACKUP_PATH = "disaster_management_before_admin.db"

# Create a backup before modifying the database
if not os.path.exists(BACKUP_PATH):
    shutil.copy2(DB_PATH, BACKUP_PATH)
    print("Database backup created successfully!")

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# Promote your registered account to admin
cursor.execute(
    "UPDATE users SET role = ? WHERE email = ?",
    ("admin", "lavanya03@gmail.com")
)

if cursor.rowcount == 1:
    conn.commit()
    print("SUCCESS: Account promoted to Admin!")
elif cursor.rowcount == 0:
    print("No matching account found. No changes made.")
else:
    conn.rollback()
    print("Unexpected result. Changes rolled back.")

# Verify the updated role
result = cursor.execute(
    "SELECT full_name, email, role FROM users WHERE email = ?",
    ("lavanya03@gmail.com",)
).fetchone()

print("\nAccount Details:")
print(result)

conn.close()