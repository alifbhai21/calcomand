import sqlite3
import json

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"

# Target sessions
SESSIONS = [
    'ses_0f7ed3d31ffemjfTIA4noesf35',  # Logo/rebranding
    'ses_0f789f1fcffeb6ZVnzSrj7W8N0',  # Auth gate, dashboard, history, profile
    'ses_0f29620ffffeq0RK5aICe5QzWS',  # Auth 401 fix, React Router
    'ses_0ec55492affeepiGG9j5jzOG37',  # Favorites, admin portal
    'ses_0e86a2737ffeg2pDcpAYkdmMGn',  # Settings page build (TARGET)
]

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

session_list = ','.join(f"'{s}'" for s in SESSIONS)

# Get all tool parts from target sessions
print("=== Querying all tool parts from target sessions ===")
query = f"""
SELECT id, session_id, time_created, data 
FROM part 
WHERE session_id IN ({session_list})
AND data LIKE '%"type":"tool"%'
ORDER BY time_created ASC
"""
cursor.execute(query)
rows = cursor.fetchall()
print(f"Found {len(rows)} tool parts")

# Count by tool type
tool_counts = {}
for row in rows:
    data = row[3]
    if data:
        try:
            parsed = json.loads(data)
            tool_name = parsed.get('tool', 'unknown')
            tool_counts[tool_name] = tool_counts.get(tool_name, 0) + 1
        except:
            pass

print("\nTool usage counts:")
for tool, count in sorted(tool_counts.items()):
    print(f"  {tool}: {count}")

# Show write operations
print("\n\n=== WRITE OPERATIONS ===")
query = f"""
SELECT id, session_id, time_created, data 
FROM part 
WHERE session_id IN ({session_list})
AND data LIKE '%"tool":"write"%'
ORDER BY time_created ASC
"""
cursor.execute(query)
rows = cursor.fetchall()
print(f"Found {len(rows)} write operations")

for row in rows:
    print(f"\nPart ID: {row[0]}")
    print(f"Session ID: {row[1]}")
    data = row[3]
    if data:
        try:
            parsed = json.loads(data)
            state = parsed.get('state', {})
            input_data = state.get('input', {})
            file_path = input_data.get('file_path', input_data.get('filePath', 'N/A'))
            print(f"File: {file_path}")
        except Exception as e:
            print(f"Error parsing: {e}")

# Show edit operations
print("\n\n=== EDIT OPERATIONS ===")
query = f"""
SELECT id, session_id, time_created, data 
FROM part 
WHERE session_id IN ({session_list})
AND data LIKE '%"tool":"edit"%'
ORDER BY time_created ASC
"""
cursor.execute(query)
rows = cursor.fetchall()
print(f"Found {len(rows)} edit operations")

for row in rows:
    print(f"\nPart ID: {row[0]}")
    print(f"Session ID: {row[1]}")
    data = row[3]
    if data:
        try:
            parsed = json.loads(data)
            state = parsed.get('state', {})
            input_data = state.get('input', {})
            file_path = input_data.get('file_path', input_data.get('filePath', 'N/A'))
            print(f"File: {file_path}")
        except Exception as e:
            print(f"Error parsing: {e}")

conn.close()
