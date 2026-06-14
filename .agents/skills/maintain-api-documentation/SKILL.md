---
name: maintain-api-documentation
description: Mandates that any modification, creation, or deletion of backend API endpoints must be accompanied by an update to the backend API documentation.
---

# Rule: Keep API Documentation Sync'd

This workspace skill ensures that the backend documentation remains the single source of truth for all API consumers and developers.

## When to Use
This skill **MUST** be run by the agent every time:
- A routing file in [routes/](file:///d:/CalcCommand/backend/routes/) is created, modified, or deleted.
- An endpoint path, HTTP method, header schema, request body, query parameter, or response payload shape changes.
- New error codes or status transitions are introduced.

## Execution Workflow

### Step 1: Analyze the API Changes
Identify the exact modifications made to the API surface. Check:
- **Route / Path:** e.g., `/api/auth/login`
- **Method:** `GET`, `POST`, `PUT`, `DELETE`, `PATCH`
- **Headers Required:** (e.g., `x-admin-secret`, `Authorization`)
- **Request Parameters:** Path parameters (e.g., `:id`) and Query parameters (e.g., `?days=30`)
- **Body Schema:** Required and optional fields in the JSON body.
- **Success Code & Payload:** e.g., `201 Created` with success object.
- **Error Scenarios & Status Codes:** e.g., validation failure (`400`), unauthorized access (`401`), forbidden roles (`403`).

---

### Step 2: Locate the Documentation Section
Open [API_DOCUMENTATION.md](file:///d:/CalcCommand/backend/API_DOCUMENTATION.md) and search for the category corresponding to the modified route:
- **Auth Endpoints**
- **User Profile Endpoints**
- **Calculations & History Endpoints**
- **Favorites Endpoints**
- **Subscription & Payments Endpoints**
- **Email & Contacts Endpoints**
- **Admin & Control Panel Endpoints**
- **Public Directories & Utility Endpoints**

---

### Step 3: Update the Endpoint Specification
Update the markdown table, parameters, request body snippets, and response examples to reflect the new state. 
- If a route is **new**, add it to the correct category folder list.
- If a route is **removed**, delete it from the documentation.
- If request/response attributes change, update the JSON code blocks.

---

### Step 4: Update Workflows & Error Registry
- **State Transitions:** If the status logic changes (e.g., contact ticket statuses or payment events), update the corresponding `mermaid` diagram in [API_DOCUMENTATION.md](file:///d:/CalcCommand/backend/API_DOCUMENTATION.md).
- **Error Reference:** If a new custom error code (e.g., `CARD_DECLINED`) or HTTP status code is introduced, add it to the reference table in Section 6.

---

### Step 5: Save and Verify
Verify that:
- All Markdown tables are correctly aligned.
- All code blocks have language syntax specifiers (e.g., ````json` or ````javascript`).
- All internal links and file links are properly formatted and clickable.
