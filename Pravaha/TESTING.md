# Pravaha Testing

This repo now has a layered regression harness so routine changes can be checked without rebuilding ad hoc scripts.

## What Exists

- Isolated backend runner: `scripts/run_offline_tests.py` uses a disposable local MongoDB server, fixed AI/retrieval responses, dummy signing keys and disabled external network connections. No populated `.env` is loaded.
- Repository hygiene checks: `scripts/check_repository.py` checks tracked local files and common token formats.
- Smoke checks:
  - [auth_smoke.py](scripts/auth_smoke.py)
  - [automation_smoke.py](scripts/automation_smoke.py)
  - [product_smoke.py](scripts/product_smoke.py)
- Detailed backend integration tests:
  - [test_database_calls.py](backend/tests/test_database_calls.py)
  - [test_auth_and_general_routes.py](backend/tests/test_auth_and_general_routes.py)
  - [test_chat_and_buyer_flow.py](backend/tests/test_chat_and_buyer_flow.py)
  - [test_admin_workflows.py](backend/tests/test_admin_workflows.py)
  - [test_realtime_and_optional_live_providers.py](backend/tests/test_realtime_and_optional_live_providers.py)
- Unified runner:
  - [run_regression.py](scripts/run_regression.py)

## Design

- Tests load the existing backend `.env`.
- Mongo tests do not touch the live `pravaha` or `pravaha_app` databases.
- The harness remaps the backend to disposable temp DB names for each test run while still using the real connection string and external API credentials.
- Real Groq, Pinecone, Cohere, and other configured integrations are used where the code path naturally calls them.
- Destructive provider tests are opt-in and skipped by default.

## Default Commands

For repeatable checks without provider credentials, start a dedicated local MongoDB instance. From `Pravaha/`, using Python 3.11:

```powershell
python -m pip install -r backend/requirements-test.txt
python scripts/run_offline_tests.py --mongo-uri mongodb://127.0.0.1:27017
```

The isolated runner rejects non-local MongoDB URLs and credentials. It uses temporary test database names. It tests routes, persistence and service integration against deterministic provider fixtures, not actual model output or provider connectivity. Two live email/call tests remain skipped. `.github/workflows/verify.yml` runs this mode with its own MongoDB service.

The commands below are the existing provider-backed smoke/integration mode and require separate test credentials:

Run the full suite:

```powershell
cd Pravaha
backend\.venv\Scripts\python.exe scripts\run_regression.py
```

Run backend only:

```powershell
cd Pravaha
backend\.venv\Scripts\python.exe scripts\run_regression.py --backend-only
```

Run frontend only:

```powershell
cd Pravaha
backend\.venv\Scripts\python.exe scripts\run_regression.py --frontend-only
```

Run only detailed backend tests:

```powershell
cd Pravaha
backend\.venv\Scripts\python.exe -m unittest discover backend/tests -v
```

## Optional Live Provider Tests

These are skipped unless explicitly enabled:

- `ENABLE_LIVE_EMAIL_TESTS=1`
- `LIVE_TEST_EMAIL_RECIPIENT=<safe test inbox>`
- `ENABLE_LIVE_CALL_TESTS=1`
- `LIVE_TEST_PHONE_NUMBER=<safe test number>`

The live-provider tests are intentionally gated because they can send real email or place real calls.

## Coverage Summary

- Auth:
  - register, login, `/me`, logout, protected-route access
- Internal chat:
  - authenticated `/chat/response`
  - `/chat/close_session`
- Public proposal flow:
  - public proposal fetch
  - proposal view tracking
  - buyer chat persistence
- Admin workflows:
  - analytics
  - onboarding state
  - proposal engagement and revision suggestions
  - search
  - call insights
  - daily brief
  - next-best action
  - automation CRUD and run flow
- Database helpers:
  - legacy auth DB calls
  - app DB proposal, call, CRM token, sync log, onboarding helpers
- Realtime:
  - coaching websocket + VAPI webhook path
- Frontend verification:
  - lint
  - production build
