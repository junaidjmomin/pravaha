# Pravaha

**An AI sales workspace that connects product knowledge, buyer conversations and follow-up work.**

Pravaha is a full-stack development prototype for sales representatives, managers and buyers. It brings document-backed chat, shareable proposals, call coaching and CRM workflows into one application.

Built with **Next.js, TypeScript, FastAPI, MongoDB, Groq, Pinecone and Cohere**.

## Product Tour

![Pravaha landing page](docs/images/landing.png)

The landing page above is captured from the running application. [View the sign-in screen](docs/images/sign-in.png).

## What You Can Explore

| Workflow | Implementation |
| --- | --- |
| Document-backed conversations | Upload PDFs, create embeddings and retrieve product context for AI chat. |
| Interactive proposals | Generate a proposal, share its public link and collect buyer questions through contextual chat. |
| Sales coaching | Initiate Vapi calls, receive transcripts over webhooks and deliver coaching tips through WebSockets. |
| CRM and outreach | Connect HubSpot, inspect sync logs and send email campaigns through SMTP. |
| Sales intelligence | Review proposal engagement, call insights, next-action recommendations and manager briefs. |
| Background workflows | Configure internal automations and inspect execution history. |

These flows are present in the codebase; external integrations require your own accounts and credentials. Screenshots demonstrate the interface, not production adoption or independently verified sales outcomes.

## Architecture

```mermaid
flowchart LR
    people["Buyers, reps and managers"] --> web["Next.js + TypeScript"]
    web --> api["FastAPI"]
    api --> db[("MongoDB")]
    api --> rag["Document retrieval"]
    rag --> cohere["Cohere embeddings"]
    rag --> pinecone[("Pinecone")]
    api --> groq["Groq language models"]
    api --> integrations["HubSpot / SMTP / Vapi + Twilio"]
    integrations --> hooks["Webhooks"]
    hooks --> api
    api --> realtime["WebSocket coaching + event streams"]
    realtime --> web
```

The frontend handles the sales workspace and public proposal view. FastAPI owns authentication, document processing, business workflows and provider integrations. MongoDB stores application state; Pinecone stores document vectors.

[Architecture and request flows](docs/architecture.md)

## Run Locally

Use Node.js 20.9+ and Python 3.11. You also need MongoDB and credentials for the features you intend to exercise. Pandoc is required for local document conversion paths.

**Backend** (PowerShell, from the repository root):

```powershell
cd Pravaha/backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements_fixed.txt
Copy-Item .env.example .env
New-Item -ItemType Directory -Force all_documents, input_documents | Out-Null
# Fill in .env before starting the API.
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

**Frontend** (a second terminal, from the repository root):

```powershell
cd Pravaha/frontend
npm ci
Copy-Item .env.local.example .env.local
npm run dev
```

On macOS/Linux, activate the Python environment with `source .venv/bin/activate`, use `cp` for the example files and create the runtime directories with `mkdir -p all_documents input_documents`.

- Frontend: http://localhost:3000
- API reference: http://localhost:8000/docs
- [Configuration and integration setup](docs/setup.md)

The landing and sign-in screens can be viewed with only the frontend running. Authenticated workflows require the API and MongoDB.

## Repository Guide

```text
Pravaha/
  frontend/           Next.js application, components and design tokens
  backend/
    routers/          Authenticated, buyer-facing and event APIs
    utils/            AI, retrieval, persistence and integration services
    tests/            Backend regression and integration checks
  scripts/            Smoke checks and regression runner
docs/
  architecture.md     System boundaries and workflow diagrams
  setup.md            Configuration and provider prerequisites
  images/             Screenshots from the running application
```

## Verification

For backend route and database checks without provider credentials, use a disposable local MongoDB server and the isolated runner:

```powershell
# From Pravaha, with a Python 3.11 environment activated
python -m pip install -r backend/requirements-test.txt
python scripts/run_offline_tests.py
```

This runner uses real local MongoDB semantics and deterministic model/retrieval fixtures. It does not verify live provider behavior. GitHub Actions starts a disposable MongoDB service for this check.

```powershell
# From Pravaha/frontend
npm run lint
npm run build

# From Pravaha, with the backend environment activated
python scripts/run_regression.py --backend-only
```

The backend suite uses disposable database names but still needs configured MongoDB and can call external AI providers. Email and phone-call tests are opt-in. See [testing guidance](Pravaha/TESTING.md).

Run `python Pravaha/scripts/check_repository.py` from the repository root to check tracked-file hygiene and common credential signatures. It is also enforced in CI; it is not an exhaustive secret audit.

## Scope and Tradeoffs

This is a portfolio prototype, not a production service. It uses one backend process for background work and some realtime state; multi-instance deployment needs shared coordination. Authentication currently uses the backend's cookie-based JWT flow. Historical auth data and application data use separate MongoDB database names.

Some dashboard content can come from seed data. Provider-backed functionality, deployment configuration and dependency compatibility need verification in the target environment. Proposal PDF export also uses an external conversion service.

Created by [Junaid](https://github.com/junaidjmomin). Built as part of the 100x Buildathon project; see Git history for contributor attribution.

## License

Original project code is licensed under the [MIT License](LICENSE), unless a
file or component states otherwise. Existing contributor copyrights, bundled
asset notices and third-party licenses remain in effect.
