import os, hashlib, json

def get_file_hash(filepath):
    """Calculate MD5 hash of a file."""
    try:
        with open(filepath, 'rb') as f:
            return hashlib.md5(f.read()).hexdigest()
    except:
        return None

def get_file_size(filepath):
    """Get file size."""
    try:
        return os.path.getsize(filepath)
    except:
        return 0

def scan_directory(root_dir, skip_dirs=None):
    """Scan directory and return dict of files with their info."""
    if skip_dirs is None:
        skip_dirs = {'.git', 'node_modules', '.mimocode', '__pycache__', '.next', 'dist', 'build'}
    
    files = {}
    for dirpath, dirnames, filenames in os.walk(root_dir):
        # Skip excluded directories
        dirnames[:] = [d for d in dirnames if d not in skip_dirs]
        
        for filename in filenames:
            filepath = os.path.join(dirpath, filename)
            rel_path = os.path.relpath(filepath, root_dir).replace('\\', '/')
            
            files[rel_path] = {
                'path': filepath,
                'rel_path': rel_path,
                'size': get_file_size(filepath),
                'hash': get_file_hash(filepath),
            }
    
    return files

# Scan both directories
print("Scanning restored directory...")
restored_files = scan_directory(r'D:\CalcCommand\restored')
print(f"  Found {len(restored_files)} files")

print("\nScanning current project directory...")
current_files = scan_directory(r'D:\CalcCommand')
print(f"  Found {len(current_files)} files")

# Compare
print("\n" + "=" * 100)
print("DIRECTORY COMPARISON REPORT")
print("=" * 100)

# Files only in restored (missing from current)
missing_files = set(restored_files.keys()) - set(current_files.keys())
print(f"\n{'─' * 80}")
print(f"MISSING FILES (in restored but not in current): {len(missing_files)}")
print(f"{'─' * 80}")
for f in sorted(missing_files):
    info = restored_files[f]
    print(f"  {f} ({info['size']} bytes)")

# Files only in current (extra in current)
extra_files = set(current_files.keys()) - set(restored_files.keys())
print(f"\n{'─' * 80}")
print(f"EXTRA FILES (in current but not in restored): {len(extra_files)}")
print(f"{'─' * 80}")
for f in sorted(extra_files):
    info = current_files[f]
    print(f"  {f} ({info['size']} bytes)")

# Files in both but different
common_files = set(restored_files.keys()) & set(current_files.keys())
different_files = []
identical_files = []

for f in sorted(common_files):
    if restored_files[f]['hash'] != current_files[f]['hash']:
        different_files.append(f)
    else:
        identical_files.append(f)

print(f"\n{'─' * 80}")
print(f"IDENTICAL FILES: {len(identical_files)}")
print(f"{'─' * 80}")
for f in sorted(identical_files):
    info = current_files[f]
    print(f"  {f} ({info['size']} bytes)")

print(f"\n{'─' * 80}")
print(f"DIFFERENT FILES: {len(different_files)}")
print(f"{'─' * 80}")
for f in sorted(different_files):
    r_info = restored_files[f]
    c_info = current_files[f]
    print(f"  {f}")
    print(f"    Restored: {r_info['size']} bytes, hash: {r_info['hash'][:8]}...")
    print(f"    Current:  {c_info['size']} bytes, hash: {c_info['hash'][:8]}...")

# Summary
print(f"\n{'=' * 100}")
print("SUMMARY")
print(f"{'=' * 100}")
print(f"  Restored directory: {len(restored_files)} files")
print(f"  Current directory: {len(current_files)} files")
print(f"  Identical files: {len(identical_files)}")
print(f"  Different files: {len(different_files)}")
print(f"  Missing from current: {len(missing_files)}")
print(f"  Extra in current: {len(extra_files)}")
