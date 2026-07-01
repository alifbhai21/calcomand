import sqlite3, json, re, os, sys, hashlib
from datetime import datetime

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"
conn = sqlite3.connect(DB_PATH)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

# Get all sessions
cursor.execute("SELECT id, title, project_id, directory, time_created FROM session ORDER BY time_created")
sessions = {s['id']: dict(s) for s in cursor.fetchall()}

# Get all tool parts
cursor.execute("""
    SELECT id, message_id, session_id, data, time_created
    FROM part
    WHERE json_extract(data, '$.type') = 'tool'
    ORDER BY time_created
""")
tool_parts = cursor.fetchall()

# Get all patch parts
cursor.execute("""
    SELECT id, message_id, session_id, data, time_created
    FROM part
    WHERE json_extract(data, '$.type') = 'patch'
    ORDER BY time_created
""")
patch_parts = cursor.fetchall()

# Track files and their operations
file_ops = {}  # file_path -> list of operations

# Process tool parts
for part in tool_parts:
    try:
        data = json.loads(part['data'])
    except:
        continue
    
    tool_name = data.get('tool', '').lower()
    state = data.get('state', {})
    input_data = state.get('input', {})
    output = state.get('output', '')
    
    session_info = sessions.get(part['session_id'], {})
    
    # Get file path (different tools use different keys)
    file_path = input_data.get('filePath', '') or input_data.get('file_path', '') or input_data.get('path', '')
    
    if not file_path:
        continue
    
    # Normalize path
    file_path = file_path.replace('\\', '/')
    
    # Create operation record
    op = {
        'part_id': part['id'],
        'session_id': part['session_id'],
        'session_title': session_info.get('title', 'N/A'),
        'time': part['time_created'],
        'tool': tool_name,
        'file_path': file_path,
    }
    
    if tool_name == 'write':
        op['content'] = input_data.get('content', '')
        op['content_len'] = len(op['content'])
        op['source'] = 'Write'
    elif tool_name == 'edit':
        op['old_string'] = input_data.get('oldString', '') or input_data.get('old_string', '')
        op['new_string'] = input_data.get('newString', '') or input_data.get('new_string', '')
        op['source'] = 'Edit'
    elif tool_name == 'read':
        op['output'] = output
        op['source'] = 'Read'
    elif tool_name in ('rename', 'move', 'mv'):
        op['new_path'] = input_data.get('newPath', '') or input_data.get('new_path', '') or input_data.get('to', '')
        op['source'] = 'Rename'
    elif tool_name in ('delete', 'rm', 'unlink', 'remove'):
        op['source'] = 'Delete'
    
    if file_path not in file_ops:
        file_ops[file_path] = []
    file_ops[file_path].append(op)

# Process patch parts
for part in patch_parts:
    try:
        data = json.loads(part['data'])
    except:
        continue
    
    session_info = sessions.get(part['session_id'], {})
    files = data.get('files', [])
    
    for file_path in files:
        file_path = file_path.replace('\\', '/')
        op = {
            'part_id': part['id'],
            'session_id': part['session_id'],
            'session_title': session_info.get('title', 'N/A'),
            'time': part['time_created'],
            'tool': 'patch',
            'file_path': file_path,
            'hash': data.get('hash', ''),
            'source': 'Patch',
        }
        
        if file_path not in file_ops:
            file_ops[file_path] = []
        file_ops[file_path].append(op)

# Generate report
print("=" * 100)
print("COMPLETE RECOVERY AUDIT REPORT")
print("=" * 100)

print(f"\nTotal files with operations: {len(file_ops)}")

# Count operations by source
write_count = 0
edit_count = 0
patch_count = 0
read_count = 0
other_count = 0

for ops in file_ops.values():
    for op in ops:
        src = op.get('source', 'Unknown')
        if src == 'Write':
            write_count += 1
        elif src == 'Edit':
            edit_count += 1
        elif src == 'Patch':
            patch_count += 1
        elif src == 'Read':
            read_count += 1
        else:
            other_count += 1

print(f"Total write operations: {write_count}")
print(f"Total edit operations: {edit_count}")
print(f"Total patch operations: {patch_count}")
print(f"Total read operations: {read_count}")
print(f"Total other operations: {other_count}")

# Filter to CalcCommand project files
calc_files = {k: v for k, v in file_ops.items() if 'CalcCommand' in k or 'calc' in k.lower()}

print(f"\nCalcCommand-specific files: {len(calc_files)}")

# Detailed report for CalcCommand files
print("\n" + "=" * 100)
print("CALCCOMMAND FILES DETAILED REPORT")
print("=" * 100)

for file_path, ops in sorted(calc_files.items()):
    print(f"\n{'─' * 80}")
    print(f"FILE: {file_path}")
    print(f"{'─' * 80}")
    
    # Count operation types
    op_counts = {}
    for op in ops:
        src = op.get('source', 'Unknown')
        op_counts[src] = op_counts.get(src, 0) + 1
    
    print(f"  Operations: {', '.join(f'{k}: {v}' for k, v in op_counts.items())}")
    print(f"  Total operations: {len(ops)}")
    
    # Determine confidence
    has_write = any(op.get('source') == 'Write' for op in ops)
    has_edit = any(op.get('source') == 'Edit' for op in ops)
    has_patch = any(op.get('source') == 'Patch' for op in ops)
    has_read = any(op.get('source') == 'Read' for op in ops)
    
    if has_write:
        confidence = 'HIGH'
    elif has_edit or has_patch:
        confidence = 'MEDIUM'
    elif has_read:
        confidence = 'LOW'
    else:
        confidence = 'UNKNOWN'
    
    print(f"  Confidence: {confidence}")
    
    # Show operations
    for op in ops:
        src = op.get('source', 'Unknown')
        print(f"\n  [{src}] Session: {op.get('session_id', 'N/A')}")
        print(f"    Title: {op.get('session_title', 'N/A')[:60]}")
        if src == 'Write':
            print(f"    Content length: {op.get('content_len', 0)} chars")
        elif src == 'Edit':
            print(f"    Old string length: {len(op.get('old_string', ''))}")
            print(f"    New string length: {len(op.get('new_string', ''))}")

# Also show non-CalcCommand files
print("\n" + "=" * 100)
print("NON-CALCCOMMAND FILES (OTHER PROJECTS)")
print("=" * 100)

other_files = {k: v for k, v in file_ops.items() if 'CalcCommand' not in k and 'calc' not in k.lower()}
print(f"Total files: {len(other_files)}")

# Group by project
projects = {}
for file_path, ops in other_files.items():
    # Extract project from path
    parts = file_path.split('/')
    if len(parts) > 2:
        project = parts[0] + '/' + parts[1] if len(parts) > 1 else parts[0]
    else:
        project = file_path
    if project not in projects:
        projects[project] = []
    projects[project].append((file_path, ops))

for project, files in sorted(projects.items()):
    print(f"\n  Project: {project}")
    print(f"  Files: {len(files)}")

conn.close()
