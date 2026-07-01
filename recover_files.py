import sqlite3, json, re, os, sys
from datetime import datetime

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"
OUTPUT_DIR = r"D:\CalcCommand\recovered"

# Create output directory
os.makedirs(OUTPUT_DIR, exist_ok=True)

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
    
    # Only process CalcCommand files
    if 'CalcCommand' not in file_path and 'calc' not in file_path.lower():
        continue
    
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
    else:
        continue  # Skip other tools
    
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
        
        # Only process CalcCommand files
        if 'CalcCommand' not in file_path and 'calc' not in file_path.lower():
            continue
        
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

print(f"Found {len(file_ops)} CalcCommand files with operations")

# Recover files
recovered_count = 0
skipped_count = 0

for file_path, ops in sorted(file_ops.items()):
    # Determine the best recovery method
    has_write = any(op.get('source') == 'Write' for op in ops)
    has_edit = any(op.get('source') == 'Edit' for op in ops)
    has_read = any(op.get('source') == 'Read' for op in ops)
    
    if has_write:
        # Use the most recent write operation
        write_ops = [op for op in ops if op.get('source') == 'Write']
        latest_write = max(write_ops, key=lambda x: x.get('time', 0))
        content = latest_write.get('content', '')
        
        if content:
            # Create output path
            rel_path = file_path.replace('D:/CalcCommand/', '')
            output_path = os.path.join(OUTPUT_DIR, rel_path)
            
            # Create directory
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            
            # Write file
            with open(output_path, 'w', encoding='utf-8') as f:
                f.write(content)
            
            print(f"✓ RECOVERED (Write): {rel_path} ({len(content)} chars)")
            recovered_count += 1
        else:
            print(f"✗ SKIPPED (Empty write): {file_path}")
            skipped_count += 1
    
    elif has_edit:
        # For edit operations, we need the base content first
        # Try to find a read operation with the base content
        read_ops = [op for op in ops if op.get('source') == 'Read']
        
        if read_ops:
            # Use the first read as base, then apply edits
            base_read = min(read_ops, key=lambda x: x.get('time', 0))
            base_output = base_read.get('output', '')
            
            # Extract content from read output
            content_match = re.search(r'<content>(.*?)</content>', base_output, re.DOTALL)
            if content_match:
                content = content_match.group(1)
                
                # Apply edits in chronological order
                edit_ops = [op for op in ops if op.get('source') == 'Edit']
                edit_ops.sort(key=lambda x: x.get('time', 0))
                
                for edit_op in edit_ops:
                    old_string = edit_op.get('old_string', '')
                    new_string = edit_op.get('new_string', '')
                    
                    if old_string and old_string in content:
                        content = content.replace(old_string, new_string, 1)
                
                # Create output path
                rel_path = file_path.replace('D:/CalcCommand/', '')
                output_path = os.path.join(OUTPUT_DIR, rel_path)
                
                # Create directory
                os.makedirs(os.path.dirname(output_path), exist_ok=True)
                
                # Write file
                with open(output_path, 'w', encoding='utf-8') as f:
                    f.write(content)
                
                print(f"✓ RECOVERED (Edit): {rel_path} ({len(content)} chars)")
                recovered_count += 1
            else:
                print(f"✗ SKIPPED (Could not extract base content): {file_path}")
                skipped_count += 1
        else:
            print(f"✗ SKIPPED (Edit without base content): {file_path}")
            skipped_count += 1
    
    elif has_read:
        # Use the most recent read operation
        read_ops = [op for op in ops if op.get('source') == 'Read']
        latest_read = max(read_ops, key=lambda x: x.get('time', 0))
        output = latest_read.get('output', '')
        
        # Extract content from read output
        content_match = re.search(r'<content>(.*?)</content>', output, re.DOTALL)
        if content_match:
            content = content_match.group(1)
            
            # Create output path
            rel_path = file_path.replace('D:/CalcCommand/', '')
            output_path = os.path.join(OUTPUT_DIR, rel_path)
            
            # Create directory
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            
            # Write file
            with open(output_path, 'w', encoding='utf-8') as f:
                f.write(content)
            
            print(f"✓ RECOVERED (Read): {rel_path} ({len(content)} chars)")
            recovered_count += 1
        else:
            print(f"✗ SKIPPED (Could not extract content): {file_path}")
            skipped_count += 1
    else:
        print(f"✗ SKIPPED (No recoverable operations): {file_path}")
        skipped_count += 1

print(f"\n{'=' * 80}")
print(f"RECOVERY COMPLETE")
print(f"{'=' * 80}")
print(f"  Files recovered: {recovered_count}")
print(f"  Files skipped: {skipped_count}")
print(f"  Output directory: {OUTPUT_DIR}")

conn.close()
