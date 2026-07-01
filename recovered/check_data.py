import sqlite3
import json

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# Target sessions
SESSIONS = [
    'ses_0f7ed3d31ffemjfTIA4noesf35',
    'ses_0f789f1fcffeb6ZVnzSrj7W8N0',
    'ses_0f29620ffffeq0RK5aICe5QzWS',
    'ses_0ec55492affeepiGG9j5jzOG37',
    'ses_0e86a2737ffeg2pDcpAYkdmMGn',
]

session_list = ','.join(f"'{s}'" for s in SESSIONS)

# Look for parts with tool-related data in these sessions
print("=== Looking for tool-related parts ===")
query = f"""
SELECT id, session_id, data 
FROM part 
WHERE session_id IN ({session_list})
AND data LIKE '%write%' OR data LIKE '%edit%'
LIMIT 20
"""
cursor.execute(query)
rows = cursor.fetchall()
print(f"Found {len(rows)} parts with write/edit references")

for row in rows[:5]:
    print(f"\nPart ID: {row[0]}")
    print(f"Session ID: {row[1]}")
    data = row[2]
    if data:
        try:
            parsed = json.loads(data)
            print(f"Keys: {list(parsed.keys())}")
            print(f"Type: {parsed.get('type', 'N/A')}")
            # Print truncated data
            print(f"Data (first 500 chars): {data[:500]}")
        except:
            print(f"Data (first 500 chars): {data[:500]}")

# Check message table for tool-related content
print("\n\n=== Looking for tool-related messages ===")
query = f"""
SELECT id, session_id, data 
FROM message 
WHERE session_id IN ({session_list})
LIMIT 10
"""
cursor.execute(query)
rows = cursor.fetchall()
print(f"Found {len(rows)} messages in target sessions")

for row in rows[:5]:
    print(f"\nMessage ID: {row[0]}")
    print(f"Session ID: {row[1]}")
    data = row[2]
    if data:
        try:
            parsed = json.loads(data)
            print(f"Keys: {list(parsed.keys())}")
            print(f"Role: {parsed.get('role', 'N/A')}")
        except:
            print(f"Data (first 200 chars): {data[:200]}")

conn.close()
