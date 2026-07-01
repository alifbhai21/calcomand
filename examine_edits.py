import sqlite3, json

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"
conn = sqlite3.connect(DB_PATH)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

# Get all edit tool parts
cursor.execute("""
    SELECT id, session_id, data, time_created
    FROM part
    WHERE json_extract(data, '$.type') = 'tool'
    AND json_extract(data, '$.tool') = 'edit'
    ORDER BY time_created
    LIMIT 10
""")
edit_parts = cursor.fetchall()

print(f"Found {len(edit_parts)} edit operations")
for part in edit_parts:
    data = json.loads(part['data'])
    state = data.get('state', {})
    input_data = state.get('input', {})
    
    print(f"\n=== Edit Operation ===")
    print(f"Part ID: {part['id']}")
    print(f"Session: {part['session_id']}")
    print(f"Input keys: {list(input_data.keys())}")
    print(f"Full input (first 800 chars): {json.dumps(input_data, indent=2)[:800]}")
    print()

# Also check write operations for CalcCommand project
print("\n=== CALC COMMAND WRITE OPERATIONS ===")
cursor.execute("""
    SELECT id, session_id, data, time_created
    FROM part
    WHERE json_extract(data, '$.type') = 'tool'
    AND json_extract(data, '$.tool') = 'write'
    AND json_extract(data, '$.state.input.filePath') LIKE '%CalcCommand%'
    ORDER BY time_created
""")
calc_writes = cursor.fetchall()
print(f"Found {len(calc_writes)} CalcCommand write operations")

for part in calc_writes:
    data = json.loads(part['data'])
    state = data.get('state', {})
    input_data = state.get('input', {})
    file_path = input_data.get('filePath', '')
    content_len = len(input_data.get('content', ''))
    print(f"\n  File: {file_path}")
    print(f"  Content length: {content_len}")

conn.close()
