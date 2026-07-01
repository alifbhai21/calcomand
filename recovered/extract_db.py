import sqlite3

conn = sqlite3.connect(r'C:\Users\HP\.local\share\mimocode\mimocode.db')
cur = conn.cursor()

# List tables
cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = [row[0] for row in cur.fetchall()]
print("Tables:", tables)

# Check schema of relevant tables
for t in tables:
    cur.execute(f"PRAGMA table_info({t})")
    cols = [row[1] for row in cur.fetchall()]
    print(f"\n{t} columns: {cols}")
    cur.execute(f"SELECT COUNT(*) FROM {t}")
    count = cur.fetchone()[0]
    print(f"  rows: {count}")

conn.close()
