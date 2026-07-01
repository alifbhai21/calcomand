import sqlite3, json

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"
conn = sqlite3.connect(DB_PATH)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

# Get all write tool parts
cursor.execute("""
    SELECT id, session_id, data, time_created
    FROM part
    WHERE json_extract(data, '$.type') = 'tool'
    AND json_extract(data, '$.tool') = 'write'
    ORDER BY time_created
    LIMIT 10
""")
write_parts = cursor.fetchall()

print(f"Found {len(write_parts)} write operations")
for part in write_parts:
    data = json.loads(part['data'])
    state = data.get('state', {})
    input_data = state.get('input', {})
    
    print(f"\n=== Write Operation ===")
    print(f"Part ID: {part['id']}")
    print(f"Session: {part['session_id']}")
    print(f"Input keys: {list(input_data.keys())}")
    print(f"Full input: {json.dumps(input_data, indent=2)[:500]}")
    print()

conn.close()
