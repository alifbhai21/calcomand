import sqlite3
import json
import os
from datetime import datetime

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"
PROJECT_ROOT = r"D:\CalcCommand"
RESTORE_DIR = r"D:\CalcCommand\restored"

# Target sessions (in chronological order)
SESSIONS = [
    'ses_0f7ed3d31ffemjfTIA4noesf35',  # Logo/rebranding
    'ses_0f789f1fcffeb6ZVnzSrj7W8N0',  # Auth gate, dashboard, history, profile
    'ses_0f29620ffffeq0RK5aICe5QzWS',  # Auth 401 fix, React Router
    'ses_0ec55492affeepiGG9j5jzOG37',  # Favorites, admin portal
    'ses_0e86a2737ffeg2pDcpAYkdmMGn',  # Settings page build (TARGET)
]

SESSION_NAMES = {
    'ses_0f7ed3d31ffemjfTIA4noesf35': 'Logo/rebranding',
    'ses_0f789f1fcffeb6ZVnzSrj7W8N0': 'Auth gate, dashboard, history, profile',
    'ses_0f29620ffffeq0RK5aICe5QzWS': 'Auth 401 fix, React Router',
    'ses_0ec55492affeepiGG9j5jzOG37': 'Favorites, admin portal',
    'ses_0e86a2737ffeg2pDcpAYkdmMGn': 'Settings page build',
}

def extract_tool_data(data_str):
    """Extract tool data from part JSON."""
    try:
        data = json.loads(data_str)
        if data.get('type') == 'tool':
            state = data.get('state', {})
            input_data = state.get('input', {})
            tool_name = data.get('tool', '')
            return tool_name, input_data
    except json.JSONDecodeError as e:
        pass
    return None, None

def extract_all_operations():
    """Extract all write and edit operations from the database."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    session_list = ','.join(f"'{s}'" for s in SESSIONS)
    
    # Get all tool parts from target sessions
    query = f"""
    SELECT id, session_id, time_created, data 
    FROM part 
    WHERE session_id IN ({session_list})
    AND data LIKE '%"type":"tool"%'
    ORDER BY time_created ASC
    """
    
    cursor.execute(query)
    rows = cursor.fetchall()
    conn.close()
    
    writes = []
    edits = []
    
    for row in rows:
        part_id, session_id, time_created, data_str = row
        tool_name, input_data = extract_tool_data(data_str)
        
        if tool_name == 'write' and input_data:
            file_path = input_data.get('file_path', input_data.get('filePath', ''))
            content = input_data.get('content', '')
            if file_path and 'CalcCommand' in file_path and not file_path.startswith('C:\\Users'):
                writes.append({
                    'part_id': part_id,
                    'session_id': session_id,
                    'time_created': time_created,
                    'file_path': file_path,
                    'content': content
                })
        
        elif tool_name == 'edit' and input_data:
            file_path = input_data.get('file_path', input_data.get('filePath', ''))
            old_string = input_data.get('old_string', input_data.get('oldString', ''))
            new_string = input_data.get('new_string', input_data.get('newString', ''))
            replace_all = input_data.get('replace_all', input_data.get('replaceAll', False))
            if file_path and 'CalcCommand' in file_path and not file_path.startswith('C:\\Users'):
                edits.append({
                    'part_id': part_id,
                    'session_id': session_id,
                    'time_created': time_created,
                    'file_path': file_path,
                    'old_string': old_string,
                    'new_string': new_string,
                    'replace_all': replace_all
                })
    
    return writes, edits

def normalize_path(file_path):
    """Normalize file path to use forward slashes."""
    return file_path.replace('\\', '/')

def get_relative_path(file_path):
    """Get relative path from project root."""
    normalized = normalize_path(file_path)
    if normalized.upper().startswith('D:/CALCCOMMAND/'):
        return normalized[len('D:/CalcCommand/'):]
    return os.path.basename(normalized)

def read_current_file(file_path):
    """Read the current file from disk (baseline)."""
    try:
        normalized = file_path.replace('\\', '/')
        if not os.path.exists(normalized):
            return None
        with open(normalized, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        return None

def apply_edit(content, old_string, new_string, replace_all=False):
    """Apply an edit to the content."""
    if not old_string:
        return content
    
    if replace_all:
        return content.replace(old_string, new_string)
    else:
        if old_string in content:
            return content.replace(old_string, new_string, 1)
        return content

def build_file_states():
    """Build final file states by applying writes and edits."""
    writes, edits = extract_all_operations()
    
    print(f"Found {len(writes)} write operations")
    print(f"Found {len(edits)} edit operations")
    
    # Create restoration directory
    os.makedirs(RESTORE_DIR, exist_ok=True)
    
    # Get all unique file paths
    all_files = set()
    for w in writes:
        all_files.add(normalize_path(w['file_path']))
    for e in edits:
        all_files.add(normalize_path(e['file_path']))
    
    print(f"Found {len(all_files)} unique files to process")
    
    report = []
    
    for file_path in sorted(all_files):
        relative_path = get_relative_path(file_path)
        
        print(f"\n{'=' * 60}")
        print(f"Processing: {relative_path}")
        
        # Start with initial write content or current file
        content = None
        source = "none"
        write_session = None
        edit_count = 0
        skipped_edits = 0
        
        # Find initial write for this file (use the last write as it contains the full content)
        file_writes = [w for w in writes if normalize_path(w['file_path']) == file_path]
        if file_writes:
            # Use the LAST write as it should contain the most complete content
            content = file_writes[-1]['content']
            write_session = file_writes[-1]['session_id']
            source = "write"
            print(f"  Found {len(file_writes)} write(s), using last from session {write_session}")
        else:
            # Read current file as baseline
            content = read_current_file(file_path)
            if content is not None:
                source = "baseline"
                print(f"  Using baseline file from disk")
            else:
                print(f"  WARNING: No write found and file doesn't exist on disk")
                report.append({
                    'file_path': relative_path,
                    'write_found': 'no',
                    'session': 'none',
                    'edit_count': 0,
                    'skipped_edits': 0,
                    'line_count': 0,
                    'byte_size': 0,
                    'status': 'missing'
                })
                continue
        
        # Apply all edits for this file in chronological order
        file_edits = [e for e in edits if normalize_path(e['file_path']) == file_path]
        for edit in file_edits:
            if edit['old_string'] and edit['old_string'] in content:
                content = apply_edit(content, edit['old_string'], edit['new_string'], edit['replace_all'])
                edit_count += 1
            elif edit['old_string']:
                skipped_edits += 1
        
        # Write restored file
        restored_path = os.path.join(RESTORE_DIR, relative_path)
        os.makedirs(os.path.dirname(restored_path), exist_ok=True)
        
        with open(restored_path, 'w', encoding='utf-8') as f:
            f.write(content)
        
        line_count = content.count('\n') + (1 if content and not content.endswith('\n') else 0)
        byte_size = len(content.encode('utf-8'))
        
        print(f"  Edit operations: {len(file_edits)} total, {edit_count} applied, {skipped_edits} skipped")
        print(f"  Written to: {restored_path}")
        print(f"  Final: {line_count} lines, {byte_size} bytes")
        
        report.append({
            'file_path': relative_path,
            'write_found': source,
            'session': write_session or 'baseline',
            'edit_count': edit_count,
            'skipped_edits': skipped_edits,
            'line_count': line_count,
            'byte_size': byte_size,
            'status': 'success'
        })
    
    return report

def main():
    print("=" * 80)
    print("CalcCommand Dashboard Settings - File State Reconstruction")
    print("=" * 80)
    print(f"Target sessions: {len(SESSIONS)}")
    for sid in SESSIONS:
        print(f"  - {sid}: {SESSION_NAMES[sid]}")
    print("=" * 80)
    
    report = build_file_states()
    
    print("\n\n" + "=" * 80)
    print("RECONSTRUCTION REPORT")
    print("=" * 80)
    
    success_count = sum(1 for r in report if r['status'] == 'success')
    failed_count = sum(1 for r in report if r['status'] != 'success')
    total_edits = sum(r['edit_count'] for r in report)
    total_skipped = sum(r['skipped_edits'] for r in report)
    
    for r in sorted(report, key=lambda x: x['file_path']):
        print(f"\n{r['file_path']}:")
        print(f"  Write found: {r['write_found']} (session: {r['session']})")
        print(f"  Edits applied: {r['edit_count']}, Skipped: {r['skipped_edits']}")
        print(f"  Final lines: {r['line_count']}, Bytes: {r['byte_size']}")
    
    print("\n" + "=" * 80)
    print(f"SUMMARY:")
    print(f"  Files reconstructed: {success_count}")
    print(f"  Files failed: {failed_count}")
    print(f"  Total edits applied: {total_edits}")
    print(f"  Total edits skipped: {total_skipped}")
    print("=" * 80)

if __name__ == "__main__":
    main()
