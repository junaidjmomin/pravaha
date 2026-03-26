# Pravaha Architecture and User Flow

This document describes the current repo architecture for the `Pravaha` application inside this workspace. It is based on the code in:

- `Pravaha/frontend`
- `Pravaha/backend`

The app is a split frontend/backend system with public proposal sharing, role-based AI chat, document-backed proposal generation, live call coaching, CRM integration hooks, and admin automation screens.

## Repository Shape

```text
Pravaha/
  frontend/    Next.js 16.2 app router UI
  backend/     FastAPI API, chat, proposal, call, and integration services
```

## Main Building Blocks

| Layer | Current implementation |
| --- | --- |
| Frontend | Next.js 16.2, React 18, TypeScript, Tailwind, shadcn/Radix, Axios |
| Auth UX | JWT sign-in with secure cookies, optional Clerk-backed sign-up |
| Backend | FastAPI, Starlette sessions, JWT bearer auth |
| AI chat | LangChain + Groq `llama-3.1-8b-instant` role-based prompts |
| Retrieval | PyPDF loaders, text splitting, Cohere embeddings, Pinecone vector search |
| Proposal generation | LLM summary/generation, markdown-to-HTML, external markdown-to-PDF service |
| Persistence | MongoDB collections for proposals, calls, automations, logs, onboarding state |
| Live calls | VAPI + Twilio, webhook ingestion, WebSocket coaching push |
| External ops | HubSpot OAuth/sync hooks, SMTP bulk mail |

## High-Level Architecture

```mermaid
flowchart LR
    subgraph Users["Users"]
        visitor["Visitor / Buyer"]
        user["Signed-in User"]
        rep["Sales Rep (team)"]
        admin["Sales Manager (admin)"]
        callee["Call Participant"]
    end

    subgraph Frontend["Frontend - Next.js 16.2"]
        landing["Landing / Pricing / Auth"]
        app["Protected App<br/>/chat<br/>/dashboard<br/>/onboarding"]
        proposal["Public Proposal Viewer<br/>/proposal/[id]"]
        voiceui["Voice Call UI"]
        settingsui["Settings / CRM / Automations"]
    end

    subgraph Backend["Backend - FastAPI"]
        main["main.py"]
        chrouter["/chat router"]
        publicrouter["/proposal router"]
        adminrouter["/admin router"]
        ws["/ws/coaching/{call_id}"]
        webhook["POST /webhook/vapi"]
    end

    subgraph Core["Core Services"]
        auth["JWT auth + session middleware"]
        chatbot["Role-based ChatBot<br/>user / team / admin prompts"]
        rag["RAG pipeline<br/>PDF -> chunks -> retrieval"]
        proposalgen["Proposal generation<br/>Markdown -> HTML -> PDF"]
        intelligence["Call intelligence<br/>engagement analysis<br/>automation service"]
    end

    subgraph Data["Data + Files"]
        files["Local files<br/>all_documents/<br/>input_documents/"]
        mongo["MongoDB<br/>proposals, calls, logs,<br/>automations, onboarding"]
        pinecone["Pinecone index"]
    end

    subgraph External["External Providers"]
        groq["Groq"]
        cohere["Cohere embeddings"]
        vapi["VAPI"]
        twilio["Twilio"]
        hubspot["HubSpot"]
        smtp["SMTP"]
        mdpdf["md-to-pdf service"]
        clerk["Clerk (optional)"]
    end

    visitor --> landing
    visitor --> proposal
    user --> app
    rep --> app
    rep --> voiceui
    admin --> app
    admin --> voiceui
    admin --> settingsui
    callee --> vapi

    landing --> clerk
    app --> main
    proposal --> publicrouter
    voiceui --> adminrouter
    settingsui --> adminrouter

    main --> chrouter
    main --> publicrouter
    main --> adminrouter
    main --> ws
    vapi --> webhook
    webhook --> ws

    chrouter --> auth
    publicrouter --> chatbot
    adminrouter --> auth
    chrouter --> rag
    publicrouter --> rag
    adminrouter --> proposalgen
    adminrouter --> intelligence

    chatbot --> groq
    rag --> files
    rag --> cohere
    rag --> pinecone
    proposalgen --> groq
    proposalgen --> files
    proposalgen --> mongo
    proposalgen --> mdpdf
    intelligence --> mongo
    adminrouter --> vapi
    vapi --> twilio
    adminrouter --> hubspot
    adminrouter --> smtp
```

## Backend Module Breakdown

```mermaid
flowchart TB
    main["backend/main.py"]
    auth["utils/auth.py"]
    db["utils/database.py"]
    chat["routers/chat/__init__.py"]
    buyer["routers/chat/buyer_chat.py"]
    admin["routers/admin/__init__.py"]
    vector["utils/vectorbase.py"]
    bot["utils/chatbot.py"]
    callutil["utils/call.py"]
    coach["utils/coaching.py"]
    hub["utils/hubspot.py"]
    autosvc["utils/automations.py"]
    proposalgen["routers/admin/generate_proposal.py"]
    upload["routers/admin/upload.py"]
    ingest["routers/admin/ingest.py"]
    proposals["routers/admin/proposals.py"]
    crm["routers/admin/crm.py"]
    calls["routers/admin/call.py"]
    intel["routers/admin/intelligence.py"]
    automations["routers/admin/automations.py"]

    main --> auth
    main --> db
    main --> chat
    main --> buyer
    main --> admin
    main --> coach

    chat --> vector
    chat --> bot
    buyer --> vector
    buyer --> bot
    buyer --> db

    admin --> upload
    admin --> ingest
    admin --> proposalgen
    admin --> proposals
    admin --> crm
    admin --> calls
    admin --> intel
    admin --> automations

    ingest --> vector
    proposalgen --> db
    calls --> callutil
    crm --> hub
    automations --> autosvc
```

## State and Persistence

| Concern | Where it lives now |
| --- | --- |
| Auth credentials | Mongo-backed users plus integration records; secure session cookie on the frontend |
| JWT session on frontend | Secure cookie auth with bearer fallback during migration |
| Chat session id | Starlette session middleware |
| Chatbot instances | In-memory Python dicts keyed by session and role |
| Buyer chat session | In-memory bot map plus Mongo proposal `buyer_sessions` |
| Uploaded documents | Local backend filesystem under `all_documents/` |
| Selected docs for ingest | Local backend filesystem under `input_documents/` |
| Proposal records | Mongo `proposals` collection |
| Call summaries | Mongo `calls` collection |
| Automation definitions/runs | Mongo `automations` and `automation_runs` |
| Vector index | Pinecone |

## User Flow Overview

```mermaid
flowchart TD
    start["Open Pravaha"] --> authcheck{"Signed in?"}
    authcheck -- No --> public["Landing / Pricing / Sign In / Sign Up"]
    public --> signin["/token or /register\n(optional Clerk sign-up first)"]
    signin --> role{"Role from JWT"}
    authcheck -- Yes --> role

    role -- user --> userchat["/chat\nProduct assistant"]
    role -- team --> teamchat["/chat or /salesteam_chatbot\nSales coach"]
    role -- admin --> dashboard["/dashboard\nAdmin operations"]

    dashboard --> onboarding["Onboarding wizard"]
    dashboard --> pdf["PDF ingestion"]
    dashboard --> proposals["Proposal operations"]
    dashboard --> voice["Agent calls + coaching"]
    dashboard --> settings["CRM + automations"]

    pdf --> share["Generate shareable proposal link"]
    share --> buyer["Buyer opens /proposal/[id]"]
    buyer --> buyerchat["Buyer asks proposal questions"]
```

## Flow 1: Authentication and Role Routing

```mermaid
sequenceDiagram
    participant User
    participant FE as Next.js frontend
    participant API as FastAPI
    participant Auth as JWT auth

    User->>FE: Open sign-in or sign-up
    FE->>API: POST /register or POST /token
    API->>Auth: Validate user and mint JWT
    Auth-->>API: access_token + role
    API-->>FE: access_token + role
    FE->>FE: Store session in httpOnly cookie with bearer fallback during migration
    FE->>FE: Next middleware protects non-public routes
    FE-->>User: Route admin -> /dashboard, team -> /chat; public proposal stays unauthenticated
```

### Notes

- Public frontend routes are `/`, `/pricing`, `/sign-in`, `/sign-up`, and `/proposal/*`.
- Protected routing is enforced on the frontend by Next middleware using auth cookies.
- Backend authorization is enforced with OAuth2 bearer tokens.

## Flow 2: Admin Document to Proposal Pipeline

```mermaid
sequenceDiagram
    participant Admin
    participant FE as Dashboard / PDF page
    participant API as FastAPI /admin
    participant Files as Local files
    participant Vec as Pinecone
    participant DB as MongoDB
    participant LLM as Groq + md-to-pdf

    Admin->>FE: Upload PDFs
    FE->>API: POST /admin/upload_pdf
    API->>Files: Save into all_documents/

    Admin->>FE: Select PDFs for the next run
    FE->>API: POST /admin/update_selected_docs
    API->>Files: Copy selected docs into input_documents/

    Admin->>FE: Trigger ingestion
    FE->>API: GET /admin/ingest
    API->>Vec: Load PDFs, split text, create embeddings, upsert index

    Admin->>FE: Generate proposal
    FE->>API: GET /admin/generate_proposal
    API->>DB: Read recent call insights
    API->>LLM: Summarize PDFs and generate markdown proposal
    LLM-->>API: Markdown proposal
    API->>Files: Write proposal.html and proposal.pdf
    API->>DB: Save proposal record with proposal_id
    API-->>FE: Return proposal_id
    FE-->>Admin: Copy public /proposal/{proposal_id} link
```

### Notes

- The main operational upload and selection flow lives on `/dashboard/pdf`.
- The onboarding wizard reuses the ingest/proposal endpoints, but its document step currently stages filenames rather than uploading files to the backend.

## Flow 3: Public Proposal and Buyer Chat

```mermaid
sequenceDiagram
    participant Buyer
    participant FE as /proposal/[id]
    participant API as FastAPI /proposal
    participant DB as MongoDB proposals
    participant Vec as Pinecone
    participant Bot as ChatBot(user) + Groq

    Buyer->>FE: Open shared proposal URL
    FE->>API: GET /proposal/{id}
    API->>DB: Load proposal HTML
    API-->>FE: Return sanitized proposal payload

    FE->>API: POST /proposal/{id}/view
    API->>DB: Increment views and last_view_at

    Buyer->>FE: Enter local lead info and ask a question
    FE->>API: POST /proposal/{id}/chat
    API->>DB: Append buyer message to buyer_sessions
    API->>Vec: query_index(question)
    API->>Bot: Generate contextual answer
    Bot-->>API: Assistant response
    API->>DB: Append assistant message to buyer_sessions
    API-->>FE: Return answer
    FE-->>Buyer: Render proposal-aware response
```

### Notes

- Buyer name and email are captured in browser storage on the public proposal page.
- Proposal HTML is sanitized in the frontend before rendering.
- Buyer engagement and transcript-like question history are stored in the proposal document.

## Flow 4: Role-Based Internal AI Chat

```mermaid
sequenceDiagram
    participant User as user / team / admin
    participant FE as /chat
    participant API as FastAPI /chat/response
    participant Session as Session + JWT role
    participant Vec as Pinecone
    participant Bot as ChatBot(role) + Groq

    User->>FE: Send message
    FE->>API: POST /chat/response with bearer token
    API->>Session: Resolve session_id and role from JWT
    API->>Vec: query_index(message)
    API->>Bot: Reuse or create session-role chatbot
    Bot-->>API: Role-aware answer
    API-->>FE: response + role
    FE-->>User: Render assistant response
```

### Role behavior

- `user`: product assistant
- `team`: real-time sales coach
- `admin`: sales intelligence assistant

All three roles currently share one `/chat/response` backend entrypoint and branch by prompt template.

## Flow 5: Live Voice Call and Coaching

```mermaid
sequenceDiagram
    participant Rep as Rep / Admin
    participant FE as Voice UI
    participant API as FastAPI
    participant VAPI as VAPI
    participant TEL as Twilio
    participant Coach as coaching.analyze_utterance
    participant WS as WebSocket
    participant DB as MongoDB calls

    Rep->>FE: Start outbound call
    FE->>API: POST /admin/call
    API->>VAPI: Create phone call assistant
    VAPI->>TEL: Dial participant
    API-->>FE: Return call_id

    FE->>API: Open /ws/coaching/{call_id}
    API-->>WS: Keep coaching socket open

    VAPI->>API: POST /webhook/vapi transcript chunks
    API->>Coach: Detect objection, signal, or info request
    Coach-->>API: Coaching tip JSON
    API->>WS: Push tip to rep screen

    FE->>API: Poll /admin/call_status
    API->>VAPI: Fetch live call status
    API-->>FE: Status updates

    FE->>API: GET /admin/get_last_summary
    API->>VAPI: Fetch completed summary
    API->>DB: Persist normalized call summary
    API-->>FE: Summary, objections, CRM note, next step
```

### Notes

- Real-time coaching is event-driven through VAPI webhook input and FastAPI WebSocket output.
- Completed call summaries are normalized into objection summaries, buying signals, next steps, and CRM-note text.

## Flow 6: CRM and Automation Ops

```mermaid
sequenceDiagram
    participant Admin
    participant FE as Settings UI
    participant API as FastAPI /admin
    participant HS as HubSpot
    participant DB as MongoDB

    Admin->>FE: Open settings
    FE->>API: GET CRM status, sync log, automations, runs
    API->>DB: Load operational state
    API-->>FE: Return current status

    Admin->>FE: Connect HubSpot
    FE->>API: GET /admin/crm/connect
    API->>HS: Redirect to OAuth consent
    HS-->>API: Callback with code
    API->>DB: Persist CRM tokens and portal metadata
    API-->>FE: Redirect back to settings

    Admin->>FE: Toggle or run automation
    FE->>API: POST /admin/automations/{id}/toggle or /run
    API->>DB: Update automation definition or insert run record
    API-->>FE: Return latest automation state
```

### Notes

- CRM sync helpers now fire from proposal generation, first buyer engagement, call summary persistence, and bulk email logging; manual sync endpoints remain available.
- Automation definitions and runs are stored in Mongo and surfaced in the settings UI.

## Current Architecture Notes

These are important for understanding what is fully implemented versus what is scaffolded:

- Core chat, proposal generation, public proposal viewing, buyer chat, and call-status polling are implemented as end-to-end flows.
- Auth is backed by MongoDB and secure session cookies now; remaining work is around role-routing compatibility and environment hardening.
- Chatbot instances and buyer bots are in-memory dicts. They are not horizontally scalable in their current form and reset on process restart.
- `/admin/analytics` currently serves a seeded demo analytics payload rather than a live reporting pipeline.
- CRM and onboarding persistence rely on Mongo collections in the architecture, but parts of that helper layer are still scaffolded and need alignment with `utils/database.py`.
- The intelligence module is implemented under the `/admin/intelligence/*` namespace in the backend. Frontend wiring should match that namespace consistently.

## Recommended Mental Model

The simplest way to think about Pravaha is:

1. `Next.js` handles the user experience, routing, public proposal pages, and dashboard screens.
2. `FastAPI` is the orchestration layer for auth, chat, proposal ops, file workflows, calls, CRM hooks, and automations.
3. `MongoDB` stores operational state, `Pinecone` stores document embeddings, and the backend filesystem stores uploaded/generated files.
4. `Groq` powers both chat and proposal generation, while `VAPI + Twilio` power live calling and `HubSpot` is the external CRM boundary.
