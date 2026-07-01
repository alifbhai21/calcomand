import sqlite3, json, sys

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"
conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# 1. List all tables with schemas and row counts
cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
tables = cursor.fetchall()
print("=== ALL TABLES ===")
for t in tables:
    tname = t[0]
    cursor.execute(f"PRAGMA table_info({tname})")
    cols = cursor.fetchall()
    cursor.execute(f'SELECT COUNT(*) FROM "{tname}"')
    count = cursor.fetchone()[0]
    print(f"\n--- {tname} ({count} rows) ---")
    for c in cols:
        print(f"  {c[1]} ({c[2]})")
    
    # Show sample data
    if count > 0:
        cursor.execute(f'SELECT * FROM "{tname}" LIMIT 2')
        rows = cursor.fetchall()
        col_names = [c[1] for c in cols]
        for r in rows:
            print(f"  SAMPLE: {dict(zip(col_names, r))}")

conn.close()
