import sqlite3, json, re, os, sys
from datetime import datetime

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"
conn = sqlite3.connect(DB_PATH)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

# Get all sessions with titles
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
print(f"Total tool parts: {len(tool_parts)}")

# Get all patch parts
cursor.execute("""
    SELECT id, message_id, session_id, data, time_created
    FROM part
    WHERE json_extract(data, '$.type') = 'patch'
    ORDER BY time_created
""")
patch_parts = cursor.fetchall()
print(f"Total patch parts: {len(patch_parts)}")

# Categorize operations
operations = {
    'write': [],
    'edit': [],
    'multiedit': [],
    'patch': [],
    'read_with_source': [],
    'rename': [],
    'delete': [],
    'bash_file_ops': [],
    'other_tools': [],
}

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
    
    op = {
        'part_id': part['id'],
        'session_id': part['session_id'],
        'session_title': session_info.get('title', 'N/A'),
        'time': part['time_created'],
        'tool': tool_name,
        'input': input_data,
        'output_preview': str(output)[:200] if output else '',
        'output_len': len(str(output)) if output else 0,
    }
    
    if tool_name == 'write':
        op['file_path'] = input_data.get('file_path', '')
        op['content_len'] = len(input_data.get('content', ''))
        op['has_content'] = bool(input_data.get('content', ''))
        operations['write'].append(op)
    
    elif tool_name == 'edit':
        op['file_path'] = input_data.get('file_path', '')
        op['old_string'] = input_data.get('old_string', '')
        op['new_string'] = input_data.get('new_string', '')
        op['old_len'] = len(op['old_string'])
        op['new_len'] = len(op['new_string'])
        operations['edit'].append(op)
    
    elif tool_name == 'multiedit':
        op['file_path'] = input_data.get('file_path', '')
        edits = input_data.get('edits', [])
        op['num_edits'] = len(edits)
        operations['multiedit'].append(op)
    
    elif tool_name in ('read', 'read_file', 'cat'):
        op['file_path'] = input_data.get('file_path', '') or input_data.get('filePath', '')
        # Check if output contains full source
        if output and '<content>' in str(output):
            op['has_full_source'] = True
            # Extract source content
            content_match = re.search(r'<content>(.*?)</content>', str(output), re.DOTALL)
            if content_match:
                op['source_len'] = len(content_match.group(1))
            else:
                op['source_len'] = 0
        else:
            op['has_full_source'] = False
            op['source_len'] = 0
        operations['read_with_source'].append(op)
    
    elif tool_name in ('rename', 'move', 'mv'):
        op['old_path'] = input_data.get('old_path', '') or input_data.get('from', '') or input_data.get('source', '')
        op['new_path'] = input_data.get('new_path', '') or input_data.get('to', '') or input_data.get('destination', '')
        operations['rename'].append(op)
    
    elif tool_name in ('delete', 'rm', 'unlink', 'remove'):
        op['file_path'] = input_data.get('file_path', '') or input_data.get('path', '')
        operations['delete'].append(op)
    
    elif tool_name == 'bash':
        command = input_data.get('command', '')
        # Detect file operations in bash
        if any(pat in command.lower() for pat in ['copy ', 'xcopy', 'robocopy', 'move ', 'ren ', 'rename', 'del ', 'erase', 'mkdir', 'rmdir', 'rm ']):
            op['command'] = command
            operations['bash_file_ops'].append(op)
        else:
            operations['other_tools'].append(op)
    
    else:
        operations['other_tools'].append(op)

# Process patch parts
for part in patch_parts:
    try:
        data = json.loads(part['data'])
    except:
        continue
    
    session_info = sessions.get(part['session_id'], {})
    op = {
        'part_id': part['id'],
        'session_id': part['session_id'],
        'session_title': session_info.get('title', 'N/A'),
        'time': part['time_created'],
        'tool': 'patch',
        'hash': data.get('hash', ''),
        'files': data.get('files', []),
    }
    operations['patch'].append(op)

# Print summary
print("\n" + "="*80)
print("FILE OPERATION SUMMARY")
print("="*80)

for op_type, ops in operations.items():
    print(f"\n{op_type.upper()}: {len(ops)} operations")

# Print detailed report for each category
print("\n" + "="*80)
print("DETAILED REPORT")
print("="*80)

# WRITES
if operations['write']:
    print(f"\n{'='*60}")
    print(f"WRITE OPERATIONS ({len(operations['write'])})")
    print(f"{'='*60}")
    for op in operations['write']:
        print(f"\n  File: {op['file_path']}")
        print(f"  Session: {op['session_id']} ({op['session_title'][:50]})")
        print(f"  Content length: {op['content_len']} chars")
        print(f"  Has content: {op['has_content']}")

# EDITS
if operations['edit']:
    print(f"\n{'='*60}")
    print(f"EDIT OPERATIONS ({len(operations['edit'])})")
    print(f"{'='*60}")
    for op in operations['edit']:
        print(f"\n  File: {op['file_path']}")
        print(f"  Session: {op['session_id']} ({op['session_title'][:50]})")
        print(f"  Old string length: {op['old_len']}")
        print(f"  New string length: {op['new_len']}")

# PATCHES
if operations['patch']:
    print(f"\n{'='*60}")
    print(f"PATCH OPERATIONS ({len(operations['patch'])})")
    print(f"{'='*60}")
    for op in operations['patch']:
        print(f"\n  Hash: {op['hash']}")
        print(f"  Files: {op['files']}")
        print(f"  Session: {op['session_id']} ({op['session_title'][:50]})")

# READS WITH SOURCE
if operations['read_with_source']:
    print(f"\n{'='*60}")
    print(f"READ OPERATIONS WITH SOURCE ({len(operations['read_with_source'])})")
    print(f"{'='*60}")
    reads_with_content = [op for op in operations['read_with_source'] if op.get('has_full_source')]
    print(f"  Total reads: {len(operations['read_with_source'])}")
    print(f"  Reads with full source: {len(reads_with_content)}")
    for op in reads_with_content[:20]:  # Show first 20
        print(f"\n  File: {op['file_path']}")
        print(f"  Source length: {op.get('source_len', 0)} chars")
        print(f"  Session: {op['session_id']}")

# RENAMES
if operations['rename']:
    print(f"\n{'='*60}")
    print(f"RENAME OPERATIONS ({len(operations['rename'])})")
    print(f"{'='*60}")
    for op in operations['rename']:
        print(f"\n  Old: {op['old_path']}")
        print(f"  New: {op['new_path']}")
        print(f"  Session: {op['session_id']}")

# DELETES
if operations['delete']:
    print(f"\n{'='*60}")
    print(f"DELETE OPERATIONS ({len(operations['delete'])})")
    print(f"{'='*60}")
    for op in operations['delete']:
        print(f"\n  File: {op['file_path']}")
        print(f"  Session: {op['session_id']}")

# BASH FILE OPS
if operations['bash_file_ops']:
    print(f"\n{'='*60}")
    print(f"BASH FILE OPERATIONS ({len(operations['bash_file_ops'])})")
    print(f"{'='*60}")
    for op in operations['bash_file_ops']:
        print(f"\n  Command: {op['command'][:100]}")
        print(f"  Session: {op['session_id']}")

conn.close()
