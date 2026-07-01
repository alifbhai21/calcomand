import sqlite3
import json

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"

# Target sessions
SESSIONS = [
    'ses_0f7ed3d31ffemjfTIA4noesf35',
    'ses_0f789f1fcffeb6ZVnzSrj7W8N0',
    'ses_0f29620ffffeq0RK5aICe5QzWS',
    'ses_0ec55492affeepiGG9j5jzOG37',
    'ses_0e86a2737ffeg2pDcpAYkdmMGn',
]

MISSING_FILES = [
    'HistoryView.tsx',
    'ProfileView.tsx',
    'DashboardCalculatorsView.tsx'
]

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

session_list = ','.join(f"'{s}'" for s in SESSIONS)

for missing_file in MISSING_FILES:
    print(f"\n{'=' * 60}")
    print(f"Looking for: {missing_file}")
    
    # Search for write operations
    query = f"""
    SELECT id, session_id, time_created, data 
    FROM part 
    WHERE session_id IN ({session_list})
    AND data LIKE '%{missing_file}%'
    AND data LIKE '%"tool":"write"%'
    ORDER BY time_created ASC
    """
    cursor.execute(query)
    rows = cursor.fetchall()
    print(f"  Write operations found: {len(rows)}")
    
    # Search for edit operations
    query = f"""
    SELECT id, session_id, time_created, data 
    FROM part 
    WHERE session_id IN ({session_list})
    AND data LIKE '%{missing_file}%'
    AND data LIKE '%"tool":"edit"%'
    ORDER BY time_created ASC
    """
    cursor.execute(query)
    rows = cursor.fetchall()
    print(f"  Edit operations found: {len(rows)}")
    
    if rows:
        # Show the first few edit operations to understand what was in the file
        for row in rows[:3]:
            data = row[3]
            if data:
                try:
                    parsed = json.loads(data)
                    state = parsed.get('state', {})
                    input_data = state.get('input', {})
                    old_string = input_data.get('old_string', input_data.get('oldString', ''))
                    new_string = input_data.get('new_string', input_data.get('newString', ''))
                    print(f"\n  Edit from session {row[1]}:")
                    print(f"    old_string (first 200 chars): {repr(old_string[:200])}")
                    print(f"    new_string (first 200 chars): {repr(new_string[:200])}")
                except Exception as e:
                    print(f"    Error: {e}")

conn.close()
