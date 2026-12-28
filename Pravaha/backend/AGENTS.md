# AGENTS.md

## Scope

- This directory is the FastAPI backend and local runtime storage for document/proposal generation.
- Use this file for API, service, persistence, integration, and env-related work.

## Read First

- App entrypoint, auth endpoints, WebSocket coaching, and VAPI webhook: `main.py`
- Admin router mount and endpoint wiring: `routers/admin/__init__.py`
- Authenticated role-based chat: `routers/chat/__init__.py`
- Public buyer proposal/chat endpoints: `routers/chat/buyer_chat.py`
- Shared persistence layer: `utils/database.py`
- Auth helpers: `utils/auth.py`

## Route Map

- Auth and profile: `main.py`
- Admin analytics, uploads, proposal generation, calls, onboarding, and search: `routers/admin/__init__.py`
- Proposal engagement and revision suggestions: `routers/admin/proposals.py`
- CRM OAuth and sync: `routers/admin/crm.py`
- Intelligence summaries: `routers/admin/intelligence.py`
- Internal app automations: `routers/admin/automations.py`
- Authenticated chat responses: `routers/chat/__init__.py`, `routers/chat/response.py`
- Public buyer proposal + chat: `routers/chat/buyer_chat.py`

## Service Map

- Mongo persistence: `utils/database.py`
- Chatbot and RAG retrieval: `utils/chatbot.py`, `utils/vectorbase.py`
- Proposal generation: `routers/admin/generate_proposal.py`, `utils/markdown_to_html.py`
- File upload and document staging: `routers/admin/upload.py`
- Calls, summaries, and CRM-ready notes: `utils/call.py`
- Live coaching analysis: `utils/coaching.py`
- HubSpot sync: `utils/hubspot.py`
- App automations: `utils/automations.py`
- Bulk email: `utils/bulkEmailSend.py`

## Commands

- Create venv: `python -m venv .venv`
- Activate venv: `.venv\Scripts\activate`
- Install deps: `pip install -r requirements_fixed.txt`
- Run API locally: `uvicorn main:app --reload --host 127.0.0.1 --port 8000`

## Backend Rules

- Follow the caller chain before changing behavior. Most regressions here come from response-shape drift, not isolated business logic.
- Do not assume the database name is unified:
  - auth and legacy helpers use `db = Database("pravaha")`
  - many newer flows use `Database("pravaha_app")`
- Do not treat `all_documents/` or `input_documents/` as static fixtures; they are mutable runtime directories.
- `main.py` owns the VAPI webhook and coaching WebSocket. Do not move that logic without updating the frontend WebSocket path and call flow.
- If you change an endpoint contract, update the frontend caller in the same task.

## High-Signal Workflows

- Call flow:
  - `frontend/src/components/component/voice-call.tsx`
  - `routers/admin/call.py`
  - `utils/call.py`
  - `main.py`
  - `utils/coaching.py`
  - `utils/hubspot.py`
- Proposal flow:
  - `routers/admin/upload.py`
  - `routers/admin/ingest.py`
  - `routers/admin/generate_proposal.py`
  - `routers/admin/proposals.py`
  - `routers/chat/buyer_chat.py`
  - `utils/database.py`
- CRM / automation / intelligence:
  - the frontend page is `frontend/src/app/dashboard/settings/page.tsx`
  - backend logic is split between `routers/admin/crm.py`, `routers/admin/automations.py`, `routers/admin/intelligence.py`, and their `utils/` modules

## Verification

- The backend regression and integration suite is documented in `../TESTING.md`.
- Prefer targeted verification:
  - import sanity for touched modules
  - one endpoint smoke call
  - caller/callee payload review
  - local server start if the change is integration-heavy
