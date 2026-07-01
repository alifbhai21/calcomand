import sqlite3, json, re, os, sys

DB_PATH = r"C:\Users\HP\.local\share\mimocode\mimocode.db"
conn = sqlite3.connect(DB_PATH)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

# Get distinct data types from part table
cursor.execute("SELECT DISTINCT json_extract(data, '$.type') as dtype FROM part")
types = cursor.fetchall()
print("=== DISTINCT PART DATA TYPES ===")
for t in types:
    print(f"  {t[0]}")

# Get sample of each type
print("\n=== SAMPLE DATA FOR EACH TYPE ===")
for t in types:
    dtype = t[0]
    if dtype:
        cursor.execute(f"""
            SELECT data FROM part 
            WHERE json_extract(data, '$.type') = ?
            LIMIT 1
        """, (dtype,))
        row = cursor.fetchone()
        if row:
            data = json.loads(row['data'])
            print(f"\n--- TYPE: {dtype} ---")
            print(json.dumps(data, indent=2)[:1000])

# Also check part table for tool_use patterns
print("\n=== CHECKING FOR TOOL_USE PATTERNS ===")
cursor.execute("""
    SELECT data FROM part 
    WHERE data LIKE '%tool_use%' OR data LIKE '%tool-call%'
    LIMIT 3
""")
rows = cursor.fetchall()
for row in rows:
    data = json.loads(row['data'])
    print(json.dumps(data, indent=2)[:800])
    print()

# Check for file_path references
print("\n=== CHECKING FOR FILE PATH REFERENCES ===")
cursor.execute("""
    SELECT data FROM part 
    WHERE data LIKE '%file_path%' OR data LIKE '%filePath%'
    LIMIT 3
""")
rows = cursor.fetchall()
for row in rows:
    data = json.loads(row['data'])
    print(json.dumps(data, indent=2)[:800])
    print()

# Check for content in parts
print("\n=== CHECKING FOR CONTENT IN PARTS ===")
cursor.execute("""
    SELECT data FROM part 
    WHERE json_extract(data, '$.type') = 'tool_use'
    OR json_extract(data, '$.type') = 'tool-call'
    OR json_extract(data, '$.type') = 'tool_use_block'
    LIMIT 3
""")
rows = cursor.fetchall()
for row in rows:
    data = json.loads(row['data'])
    print(json.dumps(data, indent=2)[:800])
    print()

conn.close()
