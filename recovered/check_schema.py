import sqlite3

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# List all tables
cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = cursor.fetchall()
print("Tables:", [t[0] for t in tables])

# Get schema for message table
for table in ['message', 'part']:
    cursor.execute(f"PRAGMA table_info({table})")
    columns = cursor.fetchall()
    print(f"\n{table} columns:")
    for col in columns:
        print(f"  {col[1]} ({col[2]})")

conn.close()
