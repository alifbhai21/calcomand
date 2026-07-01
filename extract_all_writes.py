import sqlite3
import json
import os

conn = sqlite3.connect(r'C:\Users\HP\.local\share\mimocode\mimocode.db')
cur = conn.cursor()

# Search for ALL write and edit tool calls in ALL target sessions
sessions = [
    "ses_0f789f1fcffeb6ZVnzSrj7W8N0",
    "ses_0f29620ffffeq0RK5aICe5QzWS",
    "ses_0ec55492affeepiGG9j5jzOG37",
    "ses_0e86a2737ffeg2pDcpAYkdmMGn",
]

output_dir = r'D:\CalcCommand\extracted'
os.makedirs(output_dir, exist_ok=True)

for session_id in sessions:
    print(f"\n{'='*60}")
    print(f"Session: {session_id}")
    print(f"{'='*60}")
    
    # Find ALL write tool calls in this session
    cur.execute("""
    SELECT p.message_id, p.data 
    FROM part p 
    WHERE p.session_id = ? AND p.data LIKE '%"tool":"write"%'
    ORDER BY p.time_created
    """, (session_id,))
    write_rows = cur.fetchall()
    print(f"  Write operations: {len(write_rows)}")
    
    for row in write_rows:
        msg_id = row[0]
        try:
            data = json.loads(row[1])
            if data.get('type') == 'tool' and data.get('tool') == 'write':
                input_data = data.get('state', {}).get('input', {})
                content = input_data.get('content', '')
                file_path = input_data.get('file_path', '')
                
                # Only extract CalcCommand project files
                if 'CalcCommand' in file_path:
                    # Get just the relative path
                    rel_path = file_path.split('CalcCommand\\')[-1] if 'CalcCommand\\' in file_path else file_path.split('CalcCommand/')[-1] if 'CalcCommand/' in file_path else os.path.basename(file_path)
                    
                    print(f"  msg={msg_id} path={rel_path} len={len(content)}")
                    
                    # Create subdirectories
                    out_dir = os.path.join(output_dir, os.path.dirname(rel_path))
                    os.makedirs(out_dir, exist_ok=True)
                    out_path = os.path.join(output_dir, rel_path)
                    with open(out_path, 'w', encoding='utf-8') as f:
                        f.write(content)
                    print(f"    -> Written to: {out_path}")
        except:
            continue
    
    # Find ALL edit tool calls in this session
    cur.execute("""
    SELECT p.message_id, p.data 
    FROM part p 
    WHERE p.session_id = ? AND p.data LIKE '%"tool":"edit"%'
    ORDER BY p.time_created
    """, (session_id,))
    edit_rows = cur.fetchall()
    print(f"  Edit operations: {len(edit_rows)}")
    
    for row in edit_rows:
        msg_id = row[0]
        try:
            data = json.loads(row[1])
            if data.get('type') == 'tool' and data.get('tool') == 'edit':
                input_data = data.get('state', {}).get('input', {})
                file_path = input_data.get('file_path', '')
                old_string = input_data.get('old_string', '')
                new_string = input_data.get('new_string', '')
                
                if 'CalcCommand' in file_path:
                    rel_path = file_path.split('CalcCommand\\')[-1] if 'CalcCommand\\' in file_path else file_path.split('CalcCommand/')[-1] if 'CalcCommand/' in file_path else os.path.basename(file_path)
                    print(f"  msg={msg_id} EDIT path={rel_path}")
                    print(f"    old: {repr(old_string[:80])}...")
                    print(f"    new: {repr(new_string[:80])}...")
        except:
            continue

conn.close()
print("\n\nDone!")
