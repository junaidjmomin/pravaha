---
name: debug-api
description: Use for Pravaha API debugging, request or response shape mismatches, auth failures, route wiring bugs, and frontend/backend integration regressions. Trace the exact caller-to-route-to-service path before changing anything.
---

# Debug API

Debug Pravaha APIs by following the request path end to end, not by patching isolated files. Most issues here come from mismatched payloads, dual database call sites, or the wrong route being inspected first.

## Workflow

1. Identify the exact caller

- Start with the frontend page or component that triggers the request.
- Check `Pravaha/frontend/src/lib/api.ts` and `Pravaha/frontend/src/lib/auth-client.ts` for base URL and auth behavior.
- Capture the route, HTTP method, query/body shape, auth header usage, and expected response fields.

2. Follow the mounted route

- Start from `Pravaha/backend/main.py`.
- For admin endpoints, move next to `Pravaha/backend/routers/admin/__init__.py`.
- For authenticated chat, use `Pravaha/backend/routers/chat/__init__.py`.
- For public proposal chat or views, use `Pravaha/backend/routers/chat/buyer_chat.py`.
- Confirm the route prefix before inspecting helpers.

3. Inspect the service and persistence layer

- Use `Pravaha/backend/utils/database.py` for Mongo collections and document shapes.
- Use `Pravaha/backend/utils/auth.py` for token and role behavior.
- Use the matching helper module for business logic:
  - proposals: `generate_proposal.py`, `proposals.py`, `vectorbase.py`
  - calls: `call.py`, `coaching.py`, `hubspot.py`
  - email: `bulkEmailSend.py`
  - automation: `automations.py`

4. Check compatibility boundaries

- Newer flows often use `Database("pravaha_app")`.
- Auth and some legacy helpers still use the global `db = Database("pravaha")`.
- Do not merge or rename database usage unless the task explicitly requires a full migration.

5. Patch both sides when needed

- If the backend response shape changes, update the frontend caller in the same task.
- If the frontend request payload is wrong, keep the backend contract stable unless there is a strong reason to change it.

## Search Discipline

- Do not waste time in `node_modules`, `.next`, `.venv`, or `__pycache__`.
- This Windows environment may reject `rg`; fall back to PowerShell `Get-ChildItem` and `Select-String`.

## Verification

- Prefer a narrow verification pass:
  - payload review
  - local import sanity
  - endpoint smoke call
  - affected frontend page check

## Common Entry Points

- Dashboard analytics: `Pravaha/frontend/src/app/dashboard/page.tsx` <-> `Pravaha/backend/routers/admin/__init__.py`
- Onboarding: `Pravaha/frontend/src/app/onboarding/page.tsx` <-> `Pravaha/backend/routers/admin/__init__.py`
- Proposals: `Pravaha/frontend/src/app/dashboard/proposals/page.tsx` <-> `Pravaha/backend/routers/admin/proposals.py`
- Buyer proposal page: `Pravaha/frontend/src/app/proposal/[id]/page.tsx` <-> `Pravaha/backend/routers/chat/buyer_chat.py`
- Voice calls: `Pravaha/frontend/src/components/component/voice-call.tsx` <-> `Pravaha/backend/utils/call.py`
