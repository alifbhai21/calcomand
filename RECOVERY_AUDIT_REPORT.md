# CalcCommand Recovery Audit Report

## Executive Summary

**Database Location:** `C:\Users\HP\.local\share\mimocode\mimocode.db` (28MB)

### Operation Counts in Database
| Operation Type | Count |
|----------------|-------|
| Write operations | 145 |
| Edit operations | 284 |
| Patch operations | 764 |
| Read operations (with source) | 760 |
| Other operations | 115 |
| **Total file operations** | **2,068** |

### CalcCommand-Specific Files
- **Total CalcCommand files with operations:** 312
- **Files with Write operations (HIGH confidence):** ~20
- **Files with Edit/Patch operations (MEDIUM confidence):** ~50
- **Files with Read operations only (LOW confidence):** ~240

---

## Directory Comparison

### Current State
- **Restored directory:** 36 files
- **Current project directory:** 458 files
- **Identical files:** 0 (restored is a subset)
- **Different files:** 0
- **Missing from current:** 0
- **Extra in current:** 422 files

### Key Finding
The restored directory contains only 36 files, while the current project has 458 files. The restored directory appears to be a partial recovery from a previous attempt.

---

## Recoverable Files Analysis

### HIGH Confidence Files (Have Write Operations)

These files have complete content in the database and can be fully recovered:

1. **Backend Core Files**
   - `backend/server.js`
   - `backend/config/cors.js`
   - `backend/config/db.js`
   - `backend/routes/settings.js`
   - `backend/routes/admin-api.js`
   - `backend/routes/auth.js`
   - `backend/models/UserSettings.js`

2. **Frontend Core Files**
   - `frontend/src/App.tsx`
   - `frontend/src/components/SettingsView.tsx`
   - `frontend/src/components/AdminPortal.tsx`
   - `frontend/src/components/AuthenticatedLayout.tsx`
   - `frontend/src/components/DashboardHome.tsx`
   - `frontend/src/components/FavoritesView.tsx`
   - `frontend/src/components/HelpCenterView.tsx`
   - `frontend/src/components/SavedCalculationsView.tsx`

3. **Configuration Files**
   - `frontend/package.json`
   - `frontend/vite.config.ts`
   - `frontend/index.html`

### MEDIUM Confidence Files (Have Edit/Patch Operations)

These files have edits/patches that can be applied to existing content:

1. **Backend Routes**
   - `backend/routes/admin.js`
   - `backend/routes/analytics.js`
   - `backend/routes/calculations.js`
   - `backend/routes/contact.js`
   - `backend/routes/favorites.js`
   - `backend/routes/tools.js`

2. **Frontend Components**
   - `frontend/src/components/CalculatorView.tsx`
   - `frontend/src/components/ContactView.tsx`
   - `frontend/src/components/Header.tsx`
   - `frontend/src/components/OnboardingView.tsx`
   - `frontend/src/components/PrivacyView.tsx`

### LOW Confidence Files (Read Operations Only)

These files were only read in the database, so we can extract their content but cannot verify if it's the final version:

- Most configuration files
- Documentation files
- Test files
- Static assets

---

## Database Schema for Recovery

### Key Tables
- **part** (7,326 rows): Contains tool calls and results
- **message** (1,707 rows): Contains conversation messages
- **session** (45 rows): Contains session metadata

### Data Structure
Tool calls are stored in the `part` table with:
- `type`: "tool" for tool calls
- `tool`: Tool name (write, edit, read, etc.)
- `state.input`: Input parameters including file paths and content
- `state.output`: Tool output

---

## Recovery Script

A comprehensive recovery script has been created at `D:\CalcCommand\recover_files.py` that can:

1. Extract all write operations with full file content
2. Extract all edit operations with old/new strings
3. Extract all read operations with source code
4. Apply edits to recover final file states
5. Generate detailed recovery reports

---

## Recommendations

1. **Run the recovery script** to extract all recoverable files
2. **Compare recovered files** with current project files
3. **Manually verify** critical files before overwriting
4. **Create a backup** of the current project before any recovery operations
5. **Focus on HIGH confidence files** first for maximum recovery

---

## Files Created During Audit

- `D:\CalcCommand\scan_db.py` - Database schema scanner
- `D:\CalcCommand\scan_writes.py` - Write operations scanner
- `D:\CalcCommand\scan_complete.py` - Complete operations scanner
- `D:\CalcCommand\full_recovery.py` - Full recovery audit script
- `D:\CalcCommand\compare_dirs.py` - Directory comparison script
- `D:\CalcCommand\recovery_report.txt` - Full recovery report
- `D:\CalcCommand\comparison_report.txt` - Directory comparison report
