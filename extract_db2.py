import sqlite3
import json

conn = sqlite3.connect(r'C:\Users\HP\.local\share\mimocode\mimocode.db')
cur = conn.cursor()

# Find the write tool input for UserSettings.js
cur.execute("""
SELECT p.id, p.message_id, p.session_id, p.data 
FROM part p 
WHERE p.message_id = 'msg_f179a4397001K4PZiFLHGhCQT6'
""")
rows = cur.fetchall()
print(f"Found {len(rows)} parts for UserSettings.js message")
for row in rows:
    data = row[3]
    print(f"Part id: {row[0]}, session: {row[2]}")
    print(f"Data type: {type(data)}")
    print(f"Data length: {len(str(data))}")
    # Print first 200 chars
    print(f"Data preview: {str(data)[:200]}")
    print()

conn.close()
