import sqlite3
import json

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# Get detailed schema for part table
cursor.execute("PRAGMA table_info(part)")
columns = cursor.fetchall()
print("part table columns:")
for col in columns:
    print(f"  {col[0]}: {col[1]} ({col[2]})")

# Get schema for message table
cursor.execute("PRAGMA table_info(message)")
columns = cursor.fetchall()
print("\nmessage table columns:")
for col in columns:
    print(f"  {col[0]}: {col[1]} ({col[2]})")

# Sample some part data to understand structure
print("\n--- Sample part data ---")
cursor.execute("SELECT id, session_id, data FROM part LIMIT 5")
rows = cursor.fetchall()
for row in rows:
    print(f"\nPart ID: {row[0]}")
    print(f"Session ID: {row[1]}")
    data = row[2]
    if data:
        try:
            parsed = json.loads(data)
            print(f"Keys: {list(parsed.keys())}")
            if 'state' in parsed:
                print(f"State keys: {list(parsed['state'].keys())}")
                if 'input' in parsed['state']:
                    print(f"Input keys: {list(parsed['state']['input'].keys())}")
        except:
            print(f"Data (first 200 chars): {data[:200]}")

# Sample some message data to understand structure
print("\n--- Sample message data ---")
cursor.execute("SELECT id, session_id, data FROM message LIMIT 5")
rows = cursor.fetchall()
for row in rows:
    print(f"\nMessage ID: {row[0]}")
    print(f"Session ID: {row[1]}")
    data = row[2]
    if data:
        try:
            parsed = json.loads(data)
            print(f"Keys: {list(parsed.keys())}")
        except:
            print(f"Data (first 200 chars): {data[:200]}")

conn.close()
