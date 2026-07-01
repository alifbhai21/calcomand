import os, shutil

RECOVERED_DIR = r'D:\CalcCommand\recovered'
CURRENT_DIR = r'D:\CalcCommand'
OUTPUT_DIR = r'D:\CalcCommand\reconstructed'

# Files to copy from current project (not recovered)
MISSING_FILES = [
    # Backend routes
    'backend/routes/payment.js',
    'backend/routes/subscription.js',
    'backend/routes/email.js',
    'backend/routes/search.js',
    'backend/routes/analytics.js',
    'backend/routes/tools.js',
    'backend/routes/leads.js',
    'backend/routes/contact.js',
    'backend/routes/sitemap.js',
    
    # Backend models
    'backend/models/Admin.js',
    'backend/models/Contact.js',
    'backend/models/Lead.js',
    'backend/models/ToolStats.js',
    
    # Backend utils
    'backend/utils/helpers.js',
    'backend/utils/logger.js',
    
    # Backend config
    'backend/.env.example',
    'backend/.gitignore',
    
    # Frontend
    'frontend/tsconfig.json',
    'frontend/src/data/seoData.ts',
    'frontend/.env.example',
    'frontend/.gitignore',
    
    # Other
    'CalcCommand.md',
]

# Files/dirs to exclude from current project copy
EXCLUDE_DIRS = {
    '.git', 'node_modules', '.mimocode', '__pycache__', 
    '.next', 'dist', 'build', 'graphify-out', 'extracted', 
    'restored', 'recovered', 'reconstructed',
    'stitch_extracted', 'nothing-design-skill',
    '.agents', '.gemini', '.opencode',
}

EXCLUDE_FILES = {
    'scan_db.py', 'scan_writes.py', 'scan_writes2.py', 'scan_complete.py',
    'full_recovery.py', 'recover_files.py', 'restore_files.py', 'reconstruct.py',
    'compare_dirs.py', 'examine_edits.py', 'examine_writes.py',
    'extract_all_writes.py', 'extract_db.py', 'extract_db2.py', 'extract_files.py',
    'find_operations.py', 'check_data.py', 'check_missing.py', 
    'check_schema.py', 'check_schema2.py', 'recovery_report.txt',
    'comparison_report.txt', 'RECOVERY_AUDIT_REPORT.md',
    'fincalc-pro-product-requirements.zip', 'finpay.pro.zip',
    'frontend-prd.md', 'skills-lock.json', 'GEMINI.md',
}

print(f'Creating reconstructed project at: {OUTPUT_DIR}')

# Clean output directory
if os.path.exists(OUTPUT_DIR):
    print('Cleaning existing reconstructed directory...')
    shutil.rmtree(OUTPUT_DIR)

os.makedirs(OUTPUT_DIR, exist_ok=True)

# Step 1: Copy all recovered files
print('\n=== Step 1: Copying recovered files ===')
recovered_count = 0
for root, dirs, files in os.walk(RECOVERED_DIR):
    for f in files:
        src = os.path.join(root, f)
        rel = os.path.relpath(src, RECOVERED_DIR)
        dst = os.path.join(OUTPUT_DIR, rel)
        
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)
        recovered_count += 1
        print(f'  + {rel}')

print(f'\nCopied {recovered_count} recovered files')

# Step 2: Copy missing files from current project
print('\n=== Step 2: Copying missing files from current project ===')
missing_count = 0
for f in MISSING_FILES:
    src = os.path.join(CURRENT_DIR, f)
    dst = os.path.join(OUTPUT_DIR, f)
    
    if os.path.exists(src):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)
        missing_count += 1
        print(f'  + {f}')
    else:
        print(f'  ! MISSING: {f}')

print(f'\nCopied {missing_count} missing files')

# Step 3: Copy package-lock.json files (needed for npm install)
print('\n=== Step 3: Copying package-lock.json files ===')
lock_files = [
    'backend/package-lock.json',
    'frontend/package-lock.json',
]
for f in lock_files:
    src = os.path.join(CURRENT_DIR, f)
    dst = os.path.join(OUTPUT_DIR, f)
    if os.path.exists(src):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)
        print(f'  + {f}')

# Step 4: Generate comparison report
print('\n=== Step 4: Generating comparison report ===')

# Count files in reconstructed
reconstructed_files = set()
for root, dirs, files in os.walk(OUTPUT_DIR):
    for f in files:
        fp = os.path.join(root, f)
        rel = os.path.relpath(fp, OUTPUT_DIR).replace('\\', '/')
        reconstructed_files.add(rel)

# Count files in current (excluding build dirs)
current_files = set()
for root, dirs, files in os.walk(CURRENT_DIR):
    dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
    for f in files:
        if f not in EXCLUDE_FILES:
            fp = os.path.join(root, f)
            rel = os.path.relpath(fp, CURRENT_DIR).replace('\\', '/')
            current_files.add(rel)

# Find differences
missing_in_reconstructed = current_files - reconstructed_files
extra_in_reconstructed = reconstructed_files - current_files

print(f'\nReconstructed files: {len(reconstructed_files)}')
print(f'Current project files: {len(current_files)}')
print(f'Missing in reconstructed: {len(missing_in_reconstructed)}')
print(f'Extra in reconstructed: {len(extra_in_reconstructed)}')

if missing_in_reconstructed:
    print('\nFiles in current but NOT in reconstructed:')
    for f in sorted(missing_in_reconstructed):
        print(f'  - {f}')

print(f'\n=== Reconstruction Complete ===')
print(f'Output: {OUTPUT_DIR}')
