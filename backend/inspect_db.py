"""Temporary DB inspection script – delete after investigation."""
import sqlite3

con = sqlite3.connect(r"d:\AI_Disaster_Management\backend\disaster_management.db")
cur = con.cursor()

print("=== All users ===")
users = cur.execute(
    "SELECT id, email, created_at FROM users ORDER BY created_at"
).fetchall()
for u in users:
    print(f"  id      = {u[0]}")
    print(f"  email   = {u[1]}")
    print(f"  created = {u[2]}")
    print()

print("=== All activities ===")
rows = cur.execute(
    "SELECT user_id, action, description, created_at "
    "FROM user_activities ORDER BY created_at"
).fetchall()
for r in rows:
    print(f"  user_id = {r[0]}")
    print(f"  action  = {r[1]!r}")
    print(f"  desc    = {r[2]!r}")
    print(f"  at      = {r[3]}")
    print()

print("=== Login activity per user ===")
for u in users:
    count = cur.execute(
        "SELECT COUNT(*) FROM user_activities "
        "WHERE action='login' AND user_id=?",
        (u[0],)
    ).fetchone()[0]
    print(f"  {u[1]} -> {count} login record(s)")

print()
print("=== submitted_request activity owner ===")
sub = cur.execute(
    "SELECT ua.user_id, u.email, ua.description "
    "FROM user_activities ua "
    "JOIN users u ON u.id = ua.user_id "
    "WHERE ua.action='submitted_request'"
).fetchall()
for s in sub:
    print(f"  user_id = {s[0]}")
    print(f"  email   = {s[1]}")
    print(f"  desc    = {s[2]!r}")

print()
print("=== Exact SQL that GET /api/history runs for lavanya03@gmail.com ===")
lavanya = cur.execute(
    "SELECT id FROM users WHERE email='lavanya03@gmail.com'"
).fetchone()
if lavanya:
    lid = lavanya[0]
    print(f"  user_id filter = {lid}")
    history_rows = cur.execute(
        "SELECT action, description, created_at "
        "FROM user_activities "
        "WHERE user_id=? "
        "ORDER BY created_at DESC",
        (lid,)
    ).fetchall()
    print(f"  Rows returned: {len(history_rows)}")
    for h in history_rows:
        print(f"    action={h[0]!r}  desc={h[1]!r}")

con.close()
print("\nInspection complete.")
