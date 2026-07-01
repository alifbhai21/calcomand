import sqlite3, json, re, os, sys

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"
conn = sqlite3.connect(DB_PATH)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

# Get all sessions
cursor.execute("SELECT id, title, project_id, directory FROM session ORDER BY time_created")
sessions = cursor.fetchall()
print(f"=== SESSIONS ({len(sessions)}) ===")
for s in sessions:
    print(f"  {s['id']} | {s['title'][:60] if s['title'] else 'N/A'} | {s['project_id']}")

# Get all parts (tool calls and results)
cursor.execute("""
    SELECT p.id, p.message_id, p.session_id, p.data, p.time_created
    FROM part p
    ORDER BY p.time_created
""")
parts = cursor.fetchall()
print(f"\n=== TOTAL PARTS: {len(parts)} ===")

# Analyze each part for file operations
write_ops = []
edit_ops = []
patch_ops = []
read_with_source = []
rename_ops = []
delete_ops = []
tool_results = []

for part in parts:
    try:
        data = json.loads(part['data'])
    except:
        continue
    
    ptype = data.get('type', '')
    body = data.get('body', '') or data.get('text', '') or data.get('content', '') or ''
    
    # Check for tool_use parts
    if ptype == 'tool_use' or ptype == 'tool-call':
        tool_name = data.get('name', '') or data.get('tool', '') or ''
        input_data = data.get('input', {}) or data.get('arguments', {}) or {}
        
        # Write operations
        if tool_name.lower() in ('write', 'create_file', 'write_file'):
            file_path = input_data.get('file_path', '') or input_data.get('path', '') or input_data.get('filePath', '')
            content = input_data.get('content', '') or input_data.get('fileContent', '') or input_data.get('new_source', '') or ''
            write_ops.append({
                'session_id': part['session_id'],
                'part_id': part['id'],
                'time': part['time_created'],
                'file_path': file_path,
                'content_len': len(content),
                'has_content': bool(content),
            })
        
        # Edit operations
        elif tool_name.lower() in ('edit', 'str_replace_editor', 'multiedit'):
            file_path = input_data.get('file_path', '') or input_data.get('path', '') or input_data.get('filePath', '')
            old_string = input_data.get('old_string', '') or input_data.get('old_str', '') or ''
            new_string = input_data.get('new_string', '') or input_data.get('new_str', '') or ''
            edit_ops.append({
                'session_id': part['session_id'],
                'part_id': part['id'],
                'time': part['time_created'],
                'file_path': file_path,
                'old_len': len(old_string),
                'new_len': len(new_string),
                'has_old': bool(old_string),
                'has_new': bool(new_string),
            })
        
        # Patch operations
        elif tool_name.lower() in ('patch', 'apply_patch', 'apply-patch'):
            file_path = input_data.get('file_path', '') or input_data.get('path', '') or input_data.get('filePath', '')
            patch_content = input_data.get('patch', '') or input_data.get('content', '') or input_data.get('diff', '') or ''
            patch_ops.append({
                'session_id': part['session_id'],
                'part_id': part['id'],
                'time': part['time_created'],
                'file_path': file_path,
                'patch_len': len(patch_content),
                'has_patch': bool(patch_content),
            })
        
        # Read operations (check for source code in results)
        elif tool_name.lower() in ('read', 'read_file', 'cat'):
            file_path = input_data.get('file_path', '') or input_data.get('path', '') or input_data.get('filePath', '')
            read_with_source.append({
                'session_id': part['session_id'],
                'part_id': part['id'],
                'time': part['time_created'],
                'file_path': file_path,
                'tool': tool_name,
            })
        
        # Rename operations
        elif tool_name.lower() in ('rename', 'move', 'mv'):
            old_path = input_data.get('old_path', '') or input_data.get('from', '') or input_data.get('source', '') or input_data.get('old_file_path', '')
            new_path = input_data.get('new_path', '') or input_data.get('to', '') or input_data.get('destination', '') or input_data.get('new_file_path', '')
            rename_ops.append({
                'session_id': part['session_id'],
                'part_id': part['id'],
                'time': part['time_created'],
                'old_path': old_path,
                'new_path': new_path,
            })
        
        # Delete operations
        elif tool_name.lower() in ('delete', 'rm', 'unlink', 'remove'):
            file_path = input_data.get('file_path', '') or input_data.get('path', '') or input_data.get('filePath', '')
            delete_ops.append({
                'session_id': part['session_id'],
                'part_id': part['id'],
                'time': part['time_created'],
                'file_path': file_path,
            })
        
        # Also check for bash commands that might be file ops
        elif tool_name.lower() in ('bash', 'bash-interactive', 'bashInteractive'):
            command = input_data.get('command', '') or input_data.get('cmd', '') or ''
            # Check for common file operations in bash
            if any(cmd in command.lower() for cmd in ['copy', 'xcopy', 'robocopy', 'move', 'ren ', 'rename', 'del ', 'erase', 'mkdir', 'rmdir']):
                # This is a potential file operation via bash
                pass  # We'll handle these separately
    
    # Check for tool results that contain file content
    elif ptype in ('tool_result', 'tool-result', 'tool_output'):
        tool_results.append({
            'session_id': part['session_id'],
            'part_id': part['id'],
            'time': part['time_created'],
            'content_preview': str(body)[:200] if body else '',
            'content_len': len(str(body)),
        })

print(f"\n=== FILE OPERATION COUNTS ===")
print(f"  Write operations: {len(write_ops)}")
print(f"  Edit operations: {len(edit_ops)}")
print(f"  Patch operations: {len(patch_ops)}")
print(f"  Read operations: {len(read_with_source)}")
print(f"  Rename operations: {len(rename_ops)}")
print(f"  Delete operations: {len(delete_ops)}")
print(f"  Tool results: {len(tool_results)}")

# Print details
if write_ops:
    print(f"\n=== WRITE OPERATIONS ===")
    for op in write_ops:
        print(f"  Session: {op['session_id']}")
        print(f"  File: {op['file_path']}")
        print(f"  Content length: {op['content_len']} chars, has_content: {op['has_content']}")
        print()

if edit_ops:
    print(f"\n=== EDIT OPERATIONS ===")
    for op in edit_ops:
        print(f"  Session: {op['session_id']}")
        print(f"  File: {op['file_path']}")
        print(f"  Old string length: {op['old_len']}, New string length: {op['new_len']}")
        print()

if patch_ops:
    print(f"\n=== PATCH OPERATIONS ===")
    for op in patch_ops:
        print(f"  Session: {op['session_id']}")
        print(f"  File: {op['file_path']}")
        print(f"  Patch length: {op['patch_len']} chars")
        print()

if rename_ops:
    print(f"\n=== RENAME OPERATIONS ===")
    for op in rename_ops:
        print(f"  Session: {op['session_id']}")
        print(f"  Old: {op['old_path']}")
        print(f"  New: {op['new_path']}")
        print()

if delete_ops:
    print(f"\n=== DELETE OPERATIONS ===")
    for op in delete_ops:
        print(f"  Session: {op['session_id']}")
        print(f"  File: {op['file_path']}")
        print()

conn.close()
