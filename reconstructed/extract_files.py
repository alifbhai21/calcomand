import sqlite3
import json
import os

conn = sqlite3.connect(r'C:\Users\HP\.local\share\mimocode\mimocode.db')
cur = conn.cursor()

# All the message IDs and their session IDs
targets = [
    ("msg_f179a4397001K4PZiFLHGhCQT6", "ses_0e86a2737ffeg2pDcpAYkdmMGn", "UserSettings.js"),
    ("msg_f179ab81e001SK86FRmh5OKMEJ", "ses_0e86a2737ffeg2pDcpAYkdmMGn", "settings.js"),
    ("msg_f13cf056b001ydi5mPWiK6zMbS", "ses_0ec55492affeepiGG9j5jzOG37", "admin-api.js"),
    ("msg_f13d14546001xqnTau1HtTIvit", "ses_0ec55492affeepiGG9j5jzOG37", "AdminPortal.tsx"),
    ("msg_f0d8c138a001a520315TU3zZR6", "ses_0f29620ffffeq0RK5aICe5QzWS", "App.tsx"),
]

output_dir = r'D:\CalcCommand\extracted'
os.makedirs(output_dir, exist_ok=True)

for msg_id, session_id, name in targets:
    print(f"\n{'='*60}")
    print(f"Extracting: {name} (msg: {msg_id})")
    print(f"{'='*60}")
    
    # Find the tool part with the write content
    cur.execute("""
    SELECT p.id, p.data 
    FROM part p 
    WHERE p.message_id = ? AND p.session_id = ?
    """, (msg_id, session_id))
    rows = cur.fetchall()
    
    found = False
    for row in rows:
        data_str = row[1]
        try:
            data = json.loads(data_str)
            if data.get('type') == 'tool' and data.get('tool') == 'write':
                input_data = data.get('state', {}).get('input', {})
                content = input_data.get('content', '')
                file_path = input_data.get('file_path', '')
                print(f"File path: {file_path}")
                print(f"Content length: {len(content)}")
                
                # Write to output file
                out_path = os.path.join(output_dir, name)
                with open(out_path, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"Written to: {out_path}")
                found = True
                break
        except json.JSONDecodeError:
            continue
    
    if not found:
        print("WARNING: Write tool part not found!")
        # Print all parts for debugging
        for row in rows:
            print(f"  Part {row[0]}: {row[1][:100]}...")

conn.close()
print("\n\nDone!")
