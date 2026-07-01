import re, os

# Check frontend imports
frontend_dir = r'D:\CalcCommand\reconstructed\frontend\src'

# Get all component files
components = []
for root, dirs, files in os.walk(frontend_dir):
    for f in files:
        if f.endswith('.tsx') or f.endswith('.ts'):
            fp = os.path.join(root, f)
            rel = os.path.relpath(fp, frontend_dir).replace('\\', '/')
            components.append(rel)

print('Frontend source files:')
for c in sorted(components):
    print(f'  {c}')

# Check App.tsx imports
app_tsx = os.path.join(frontend_dir, 'App.tsx')
if os.path.exists(app_tsx):
    with open(app_tsx, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Find all imports
    imports = re.findall(r"from\s+['\"]([^'\"]+)['\"]", content)
    local_imports = [i for i in imports if i.startswith('.')]
    
    print(f'\nApp.tsx local imports ({len(local_imports)}):')
    for imp in sorted(set(local_imports)):
        # Resolve path
        if imp.startswith('.'):
            resolved = os.path.normpath(os.path.join(os.path.dirname(app_tsx), imp))
            exists = (os.path.exists(resolved) or 
                     os.path.exists(resolved + '.tsx') or 
                     os.path.exists(resolved + '.ts') or 
                     os.path.exists(resolved + '/index.tsx'))
            status = 'OK' if exists else 'MISSING'
            print(f'  [{status}] {imp}')

# Check for missing components
print('\nChecking for missing component files...')
missing_components = []
for root, dirs, files in os.walk(frontend_dir):
    for f in files:
        if f.endswith('.tsx') or f.endswith('.ts'):
            fp = os.path.join(root, f)
            with open(fp, 'r', encoding='utf-8') as file:
                content = file.read()
            
            imports = re.findall(r"from\s+['\"]([^'\"]+)['\"]", content)
            for imp in imports:
                if imp.startswith('.'):
                    resolved = os.path.normpath(os.path.join(os.path.dirname(fp), imp))
                    exists = (os.path.exists(resolved) or 
                             os.path.exists(resolved + '.tsx') or 
                             os.path.exists(resolved + '.ts') or 
                             os.path.exists(resolved + '/index.tsx'))
                    if not exists:
                        rel_file = os.path.relpath(fp, frontend_dir).replace('\\', '/')
                        missing_components.append((rel_file, imp))

if missing_components:
    print(f'\nMissing imports found ({len(missing_components)}):')
    for file, imp in missing_components:
        print(f'  {file} -> {imp}')
else:
    print('  All imports resolved!')
