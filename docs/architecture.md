# Architecture

Pravaha separates a Next.js interface from a FastAPI service. The diagrams describe the current implementation and its service boundaries.

## Components

| Component | Responsibility | Entry points |
| --- | --- | --- |
| Frontend | Marketing, authentication, sales dashboard and public proposal viewer | `Pravaha/frontend/src/app/` |
| API | Authentication, uploads, proposals, calls and settings | `Pravaha/backend/main.py`, `routers/` |
| Persistence | Users, conversations, proposals, call summaries and automation history | `utils/database.py` |
| Retrieval | PDF loading, chunking, Cohere embeddings and Pinecone search | `utils/vectorbase.py` |
| Generation | Role-specific chat and proposal generation using Groq | `utils/chatbot.py`, `routers/admin/generate_proposal.py` |
| Integrations | HubSpot OAuth/sync, Vapi/Twilio calls, SMTP and Zapier hooks | `utils/hubspot.py`, `utils/call.py`, `utils/bulkEmailSend.py` |

## System Overview

```mermaid
flowchart TB
    subgraph Users
        buyer["Buyer"]
        rep["Sales representative"]
        manager["Sales manager"]
    end
    subgraph Application
        public["Public proposal viewer"]
        dashboard["Next.js sales workspace"]
        api["FastAPI routes and authorization"]
        jobs["Internal automation scheduler"]
        events["Event bus and coaching WebSockets"]
    end
    buyer --> public
    rep --> dashboard
    manager --> dashboard
    public --> api
    dashboard --> api
    api --> mongo[("MongoDB")]
    api --> retrieval["PDF parsing and document retrieval"]
    retrieval --> cohere["Cohere"]
    retrieval --> pinecone[("Pinecone")]
    api --> groq["Groq"]
    api --> hubspot["HubSpot"]
    api --> smtp["SMTP"]
    api --> vapi["Vapi + Twilio"]
    vapi -->|"Webhook events"| api
    api --> events
    events --> dashboard
    jobs --> mongo
    jobs --> groq
    jobs --> smtp
```

## Document and Proposal Flow

```mermaid
sequenceDiagram
    actor Rep as Authorized operator
    participant UI as Next.js
    participant API as FastAPI
    participant RAG as Cohere and Pinecone
    participant LLM as Groq
    participant DB as MongoDB
    actor Buyer
    Rep->>UI: Upload and select product PDFs
    UI->>API: Upload and ingestion requests
    API->>RAG: Split documents, embed and index
    UI->>API: Generate proposal
    API->>LLM: Document summaries and recent call insights
    LLM-->>API: Proposal text
    API->>DB: Store HTML, metadata and proposal ID
    API-->>UI: Shareable proposal ID
    Rep->>Buyer: Share proposal link
    Buyer->>UI: Open proposal and provide name/email
    UI->>API: Record view and buyer questions
    API->>LLM: Proposal context and conversation
    API->>DB: Persist buyer engagement
    API-->>UI: Contextual answer
```

PDF export currently sends proposal Markdown to an external conversion service. That is a separate boundary from the hosted HTML proposal view.

## Call and Coaching Flow

```mermaid
sequenceDiagram
    actor Rep
    participant UI as Call workspace
    participant API as FastAPI
    participant Voice as Vapi and Twilio
    participant Coach as Coaching analysis
    participant DB as MongoDB
    Rep->>UI: Enter recipient, script and context
    UI->>API: Start call
    API->>Voice: Create outbound call
    Voice-->>API: Call ID
    API-->>UI: Call ID and initial status
    UI->>API: Connect coaching WebSocket
    Voice->>API: Transcript and call events
    API->>Coach: Analyze relevant utterances
    Coach-->>API: Coaching tip
    API-->>UI: Push tip over WebSocket
    UI->>API: Poll status and request summary
    API->>DB: Persist call intelligence and CRM-ready note
```

For local development, Vapi callbacks need a public HTTPS tunnel to the backend. A tunnel does not replace backend webhook verification.

## Data and Authorization

The backend supports user, team and admin roles. The current frontend uses API-managed authentication cookies; its local state provides UI hints. Server-side checks remain the authorization boundary.

The default legacy/auth database is `pravaha`; newer workflows use `pravaha_app`. This split exists for compatibility and is not a claim of tenant isolation.

Public proposal access uses a shareable proposal ID. Buyer conversations and engagement are persisted alongside proposal data. Treat proposal links as access-bearing links.

## Current Boundaries

- Uploaded documents and generated exports use mutable filesystem directories.
- Some realtime connections and event state are process-local.
- Internal background jobs run with the API process; there is no independently deployed OpenClaw service.
- CRM sync, telephony, embeddings and email depend on configured third-party services.
- The current prototype does not establish enterprise tenancy, availability or compliance guarantees.
