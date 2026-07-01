import re, os

# Check all imports in frontend
frontend_dir = r'D:\CalcCommand\reconstructed\frontend\src'
all_imports = set()

for root, dirs, files in os.walk(frontend_dir):
    for f in files:
        if f.endswith('.tsx') or f.endswith('.ts'):
            fp = os.path.join(root, f)
            with open(fp, 'r', encoding='utf-8') as file:
                content = file.read()
            
            # Find all imports
            imports = re.findall(r"from\s+['\"]([^'\"]+)['\"]", content)
            for imp in imports:
                if not imp.startswith('.'):
                    # Extract package name
                    parts = imp.split('/')
                    if parts[0].startswith('@'):
                        pkg = parts[0] + '/' + parts[1]
                    else:
                        pkg = parts[0]
                    all_imports.add(pkg)

print('External packages imported:')
for pkg in sorted(all_imports):
    print(f'  {pkg}')

# Check which are installed
import json
with open(r'D:\CalcCommand\reconstructed\frontend\package.json', 'r') as f:
    pkg = json.load(f)

installed = set(pkg.get('dependencies', {}).keys()) | set(pkg.get('devDependencies', {}).keys())
missing = all_imports - installed

print(f'\nMissing dependencies:')
for pkg in sorted(missing):
    print(f'  {pkg}')
