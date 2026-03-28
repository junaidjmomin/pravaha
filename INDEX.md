# Pravaha — AI-Powered Sales Automation Platform | Complete Codebase Index

> Last updated: 2026-03-26

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Directory Structure](#directory-structure)
5. [Backend Guide](#backend-guide)
6. [Frontend Guide](#frontend-guide)
7. [Database & Storage](#database--storage)
8. [API Endpoints](#api-endpoints)
9. [Configuration & Environment](#configuration--environment)
10. [Key Features](#key-features)
11. [Deployment](#deployment)
12. [File Reference](#file-reference)

---

## Project Overview

Pravaha is an AI-powered sales automation platform that helps teams:

- Conduct intelligent conversations via an AI-driven sales assistant
- Upload and analyze PDF documents for context (RAG)
- Generate, share, and iteratively improve sales proposals
- Execute voice-based calls with real-time coaching
- Send bulk email campaigns
- Sync leads and deals with HubSpot CRM
- Track analytics, sales metrics, and intelligence insights

Current implementation status is tracked in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). That plan now includes a live done/partial/not-done snapshot, and several areas remain partially implemented rather than complete.

**Core Functionality**:
- Multi-turn conversational AI with persistent conversation memory
- Document-based context awareness (RAG — Retrieval Augmented Generation)
- Intelligent proposal generation + AI-driven revision suggestions
- Voice call automation (VAPI + Twilio) with live WebSocket coaching
- Buyer-facing public proposal view with embedded chat
- HubSpot CRM OAuth integration for contact/deal sync
- Dashboard with analytics, daily briefs, and next-best-action intelligence

---

## Architecture

### High-Level System Design

```
┌────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js 16.2)                     │
│  Landing → Auth → Onboarding → Chat → Dashboard → Admin Tools │
│  Port: 3000                                                    │
└───────────────────────────┬────────────────────────────────────┘
                            │ REST API (Axios)
                            ↓
┌────────────────────────────────────────────────────────────────┐
│                    BACKEND (FastAPI 0.110.2)                   │
│  /token/  → Auth (session cookie + OAuth2 form login)         │
│  /chat/   → Conversational AI, Buyer Chat                      │
│  /admin/  → PDF, Proposals, Email, Voice, CRM, Intelligence   │
│  /ws/     → WebSocket coaching during calls                    │
│  Port: 8000                                                    │
└──────┬──────────────────────────────┬──────────────────────────┘
       │                              │
       ↓                              ↓
┌──────────────┐         ┌────────────────────────┐
│  MongoDB     │         │  Pinecone              │
│  - chats     │         │  - Document embeddings │
│  - proposals │         │  - Semantic search     │
│  - sessions  │         │  - Vector storage      │
│  - onboarding│         └────────────────────────┘
└──────────────┘
       ↑                              ↑
       └──────────────┬───────────────┘
            External Services
            - Groq (llama-3.1-8b-instant chat / llama-3.3-70b-versatile voice)
            - OpenAI (GPT-3.5-turbo fallback)
            - Cohere (Embeddings)
            - VAPI (Voice Calls)
            - Twilio (Phone)
            - SMTP / Gmail (Email)
            - HubSpot (CRM OAuth)
```

### Data Flows

**Chat Flow**:
```
User Message → Frontend → POST /chat/response →
  LangChain ChatBot (role-based prompt) → Pinecone Vector Search →
  Document Context Retrieval → Groq LLM Generation →
  Response + Memory Update → Frontend Display
```

**PDF Processing Flow**:
```
POST /admin/upload_pdf → Store in all_documents/ →
  POST /admin/update_selected_docs → Move to input_documents/ →
  GET /admin/ingest → LangChain PDF Loader →
  Text Splitting → Cohere Embeddings → Pinecone Upsert
```

**Proposal Generation Flow**:
```
GET /admin/generate_proposal →
  LangChain Summarization Chain → Groq LLM Template Generation →
  Markdown Output → HTML Conversion →
  Store in all_documents/ → Save to MongoDB
```

**Voice Call + Coaching Flow**:
```
POST /admin/call → VAPI API → Outbound Call Initiated →
  VAPI Webhook → POST /webhook/vapi (transcript chunks) →
  coaching.py Analysis → WebSocket /ws/coaching/{call_id} →
  Real-time Tip Pushed to Sales Rep Dashboard
```

**Buyer Proposal Flow**:
```
Admin shares /proposal/{id} link →
  Buyer views public proposal page →
  POST /proposal/{id}/chat → buyer_chat.py →
  Session-based chatbot (no auth) → Answers buyer questions
```

---

## Technology Stack

### Backend
| Component | Technology | Version |
|---|---|---|
| Framework | FastAPI | 0.110.2 |
| Server | Uvicorn | 0.29.0 |
| Language | Python | 3.9+ |
| LLM Orchestration | LangChain | 0.1.13 |
| Primary LLM | Groq (llama-3.1-8b-instant) | langchain-groq 0.1.3 |
| Fallback LLM | OpenAI GPT-3.5-turbo | openai 1.14.3 |
| Embeddings | Cohere | cohere 5.3.3 |
| Vector DB | Pinecone | pinecone-client 3.2.2 |
| Primary DB | MongoDB | pymongo 4.7.0 |
| Auth | JWT + OAuth2 | python-jose 3.3.0 |
| Password Hashing | bcrypt | 4.1.2 |
| PDF Processing | PyPDF | 4.2.0 |
| Audio Processing | librosa, soundfile | 0.10.1 / 0.12.1 |
| Voice Integration | VAPI + Twilio | - |
| CRM | HubSpot OAuth | - |
| Email | Python SMTP | built-in |

### Frontend
| Component | Technology | Version |
|---|---|---|
| Framework | Next.js | 16.2.0 |
| Language | TypeScript | 5 |
| Styling | Tailwind CSS | 3.4.1 |
| UI Components | shadcn/ui (Radix) | latest |
| Charts | ApexCharts | 3.49.0 |
| HTTP Client | Axios | 1.6.8 |
| Animations | Framer Motion | 11.1.7 |
| Theme | next-themes | 0.3.0 |
| Markdown | react-markdown + DOMPurify | 9.0.1 / 3.3.3 |
| Drag & Drop | @dnd-kit | latest |
| Toast | react-hot-toast | 2.4.1 |
| Icons | lucide-react | 0.374.0 |
| ID Generation | uuid | 13.0.0 |

---

## Directory Structure

```
pravaha/                                     ← repo root
│
├── INDEX.md                                 ← this file
├── IMPLEMENTATION_PLAN.md                   ← development roadmap
├── architecture.md                          ← system architecture deep-dive
├── domain.md                                ← business domain & terminology
├── market.md                                ← market research & competitive analysis
│
├── .github/
│   └── agents/
│       ├── market-research.agent.md         ← Claude agent: market research
│       └── pravaha-brand.agent.md           ← Claude agent: brand guidelines
│
└── Pravaha/                                 ← main application
    ├── ABSTRACT.md                          ← project abstract
    │
    ├── backend/                             ← FastAPI server (port 8000)
    │   ├── main.py                          ← app init, auth routes, WebSocket
    │   ├── userbot.py                       ← standalone bot implementation
    │   ├── requirements_fixed.txt           ← Python dependencies (use this)
    │   ├── .env                             ← secrets (gitignored)
    │   ├── .env.example                     ← env template
    │   ├── Procfile                         ← Heroku/Render deployment
    │   │
    │   ├── routers/
    │   │   ├── admin/
    │   │   │   ├── __init__.py              ← aggregates all admin sub-routers
    │   │   │   ├── upload.py                ← PDF upload & doc management
    │   │   │   ├── ingest.py                ← trigger Pinecone ingestion
    │   │   │   ├── generate_proposal.py     ← AI proposal generation engine
    │   │   │   ├── proposals.py             ← proposal CRUD, revisions, engagement
    │   │   │   ├── analytics.py             ← analytics data endpoint
    │   │   │   ├── sendbulk.py              ← bulk email sending
    │   │   │   ├── call.py                  ← VAPI call initiation & status
    │   │   │   ├── crm.py                   ← HubSpot OAuth & sync
    │   │   │   ├── intelligence.py          ← sales intelligence & insights
    │   │   │   └── automations.py           ← workflow automation rules
    │   │   │
    │   │   └── chat/
    │   │       ├── __init__.py              ← chat router, session management
    │   │       ├── response.py              ← authenticated chatbot response
    │   │       └── buyer_chat.py            ← public buyer chat (no auth)
    │   │
    │   ├── utils/
    │   │   ├── auth.py                      ← JWT, OAuth2, user management
    │   │   ├── database.py                  ← MongoDB client & CRUD operations
    │   │   ├── chatbot.py                   ← LangChain chatbot with memory
    │   │   ├── vectorbase.py                ← Pinecone vector DB operations
    │   │   ├── call.py                      ← VAPI API wrapper
    │   │   ├── coaching.py                  ← real-time call coaching engine
    │   │   ├── bulkEmailSend.py             ← SMTP email sender
    │   │   ├── hubspot.py                   ← HubSpot CRM API wrapper
    │   │   ├── automations.py               ← automation workflow logic
    │   │   ├── analytics.py                 ← analytics calculations
    │   │   └── markdown_to_html.py          ← markdown → HTML conversion
    │   │
    │   ├── all_documents/                   ← uploaded & generated docs (HTML, PDF, MD)
    │   └── input_documents/                 ← PDFs selected for ingestion
    │
    └── frontend/                            ← Next.js app (port 3000)
        ├── package.json
        ├── tsconfig.json
        ├── next.config.mjs                  ← Turbopack enabled
        ├── tailwind.config.ts
        ├── .env                             ← frontend env vars
        ├── .env.local.example               ← template
        │
        └── src/
            ├── app/                         ← Next.js App Router
            │   ├── layout.tsx               ← root layout
            │   ├── page.tsx                 ← landing page (/)
            │   ├── (auth)/
            │   │   ├── login/page.tsx
            │   │   ├── sign-in/page.tsx
            │   │   ├── sign-up/page.tsx
            │   │   └── signup/page.tsx
            │   ├── chat/
            │   │   ├── layout.tsx
            │   │   └── page.tsx             ← team sales chat interface
            │   ├── dashboard/
            │   │   ├── layout.tsx
            │   │   ├── page.tsx             ← dashboard home / analytics
            │   │   ├── email/page.tsx       ← email campaign management
            │   │   ├── pdf/page.tsx         ← PDF upload & doc management
            │   │   ├── proposals/page.tsx   ← proposal list, view, edit
            │   │   ├── settings/page.tsx    ← user/team settings
            │   │   └── voice/page.tsx       ← voice call interface
            │   ├── onboarding/
            │   │   ├── layout.tsx
            │   │   └── page.tsx             ← user onboarding flow
            │   ├── pricing/
            │   │   └── page.tsx             ← pricing plans
            │   ├── proposal/[id]/
            │   │   └── page.tsx             ← public buyer proposal view + chat
            │   └── salesteam_chatbot/
            │       ├── layout.tsx
            │       └── page.tsx             ← dedicated sales-coach route
            │
            ├── components/
            │   ├── AppShell.tsx             ← main app layout wrapper
            │   ├── Sidebar.tsx              ← navigation sidebar
            │   ├── PromptBox.tsx            ← chat input component
            │   ├── UserChat.tsx             ← chat message display
            │   ├── TaskCard.tsx             ← task card component
            │   ├── ColumnContainer.tsx      ← flex column layout
            │   ├── chat.tsx                 ← chat wrapper
            │   ├── scroll.tsx               ← scroll utilities
            │   ├── theme-provider.tsx       ← dark/light theme context
            │   ├── theme-based-image.tsx    ← image with theme variants
            │   │
            │   ├── analytics/               ← 12 dashboard analytics widgets
            │   │   ├── analytics.tsx
            │   │   ├── visitor.tsx
            │   │   ├── average-positions.tsx
            │   │   ├── completed-goals.tsx
            │   │   ├── completed-rates.tsx
            │   │   ├── deal-status.tsx
            │   │   ├── recent-leads.tsx
            │   │   ├── sales-country.tsx
            │   │   ├── session-browser.tsx
            │   │   ├── to-do-list.tsx
            │   │   ├── top-performing.tsx
            │   │   └── top-queries.tsx
            │   │
            │   ├── charts/                  ← ApexCharts wrappers
            │   │   ├── area-chart.tsx
            │   │   ├── bar-chart.tsx
            │   │   ├── donut-chart.tsx
            │   │   ├── line-chart.tsx
            │   │   ├── pie-chart.tsx
            │   │   ├── radial-bar-chart.tsx
            │   │   └── actionless-*.tsx     ← non-interactive variants
            │   │
            │   ├── ui/                      ← shadcn/Radix primitives
            │   │   ├── avatar.tsx, button.tsx, card.tsx, checkbox.tsx
            │   │   ├── dropdown-menu.tsx, input.tsx, label.tsx
            │   │   ├── progress.tsx, scroll-area.tsx, skeleton.tsx
            │   │   ├── switch.tsx, table.tsx, textarea.tsx
            │   │   ├── ChatbotResponse.tsx  ← chatbot message renderer
            │   │   ├── Spotlight.tsx        ← spotlight animation
            │   │   └── vortex.tsx           ← vortex animation
            │   │
            │   ├── landings/                ← landing page sections
            │   │   ├── header.tsx
            │   │   ├── landing-navbar.tsx
            │   │   ├── footer.tsx
            │   │   ├── pricing.tsx
            │   │   └── demos.tsx
            │   │
            │   ├── intelligence/            ← AI insights components
            │   │   ├── daily-brief.tsx
            │   │   └── next-best-action.tsx
            │   │
            │   ├── component/               ← feature-specific components
            │   │   ├── email.tsx
            │   │   └── voice-call.tsx
            │   │
            │   └── icons/                   ← brand & social icons
            │       ├── chrome.tsx, linkedin.tsx, twitter.tsx, dribble.tsx
            │       └── check-circle.tsx
            │
            ├── icons/                       ← custom SVG icons
            │   ├── PlusIcon.tsx
            │   └── TrashIcon.tsx
            │
            ├── lib/                         ← utility libraries
            │   ├── api.ts                   ← Axios API client wrapper
            │   ├── auth-client.ts           ← client-side auth utilities
            │   ├── base-chart-options.ts    ← ApexCharts defaults
            │   ├── currency.ts              ← currency formatting
            │   ├── events.ts                ← event bus
            │   ├── utils.ts                 ← general utilities (cn, etc.)
            │
            ├── types.ts                     ← global type definitions
            └── __fakeData__/                ← mock data for dev/testing
                ├── countries.ts
                └── map/
```

---

## Backend Guide

### Entry Point — `main.py`

Initializes FastAPI app, registers all routers, configures CORS and session middleware.

**Routes defined in `main.py`**:
| Method | Path | Description |
|---|---|---|
| POST | `/token` | Login — returns auth payload and sets the httpOnly auth cookie |
| POST | `/register` | Create new user account |
| GET | `/me` | Get current user info (requires auth) |
| GET | `/` | Health check |
| WebSocket | `/ws/coaching/{call_id}` | Real-time coaching stream during calls |
| POST | `/webhook/vapi` | VAPI webhook — processes live call transcripts |

---

### Admin Router — `routers/admin/`

All endpoints require JWT authentication. Prefix: `/admin`

#### Core Admin (`__init__.py`)
| Method | Path | Description |...
|---|---|---|
| GET | `/admin/` | Health check |
| POST | `/admin/upload_pdf` | Upload PDF file |
| POST | `/admin/update_selected_docs` | Set active documents for processing |
| GET | `/admin/ingest` | Ingest selected PDFs into Pinecone |
| GET | `/admin/generate_proposal` | Generate AI proposal from ingested docs |
| GET | `/admin/get_selected_docs` | List currently selected documents |
| GET | `/admin/get_all_docs` | List all available documents |
| GET | `/admin/analytics` | Return sales analytics |
| POST | `/admin/send_bulk_email` | Send bulk emails |
| POST | `/admin/call` | Initiate VAPI voice call |
| GET | `/admin/call_status` | Check status of active call |
| GET | `/admin/get_last_summary` | Get latest call summary/transcript |
| GET | `/admin/get_html_from_file` | Retrieve document as HTML |
| POST | `/admin/onboarding/step` | Track onboarding progress step |
| GET | `/admin/onboarding` | Get user onboarding status |

#### Proposals (`proposals.py`)
| Method | Path | Description |
|---|---|---|
| GET | `/admin/proposals` | List all proposals |
| GET | `/admin/proposals/{id}/engagement` | Track buyer engagement metrics |
| DELETE | `/admin/proposals/{id}` | Archive/delete proposal |
| GET | `/admin/proposals/{id}/revision-suggestions` | List AI improvement suggestions |
| POST | `/admin/proposals/{id}/revision-suggestions/generate` | Generate new suggestions |
| POST | `/admin/proposals/{id}/revision-suggestions/{sid}/apply` | Apply a suggestion |
| POST | `/admin/proposals/{id}/regenerate-section` | Regenerate one proposal section |

#### CRM — HubSpot (`crm.py`)
| Method | Path | Description |
|---|---|---|
| GET | `/admin/crm/connect` | Start HubSpot OAuth flow |
| GET | `/admin/crm/callback` | HubSpot OAuth callback handler |
| DELETE | `/admin/crm/disconnect` | Disconnect HubSpot |
| GET | `/admin/crm/status` | Check connection status |
| GET | `/admin/crm/sync_log` | View sync history |
| POST | `/admin/crm/sync/buyer` | Sync buyer/contact data from HubSpot |
| POST | `/admin/crm/sync/call` | Push call records to HubSpot |

#### Intelligence (`intelligence.py`)
Provides AI-driven sales insights: daily briefs, next-best-action recommendations, deal health scoring, objection pattern analysis.

#### Automations (`automations.py`)
Manages workflow automation: auto-send proposals on triggers, follow-up sequences, lead routing rules....

---

### Chat Router — `routers/chat/`

#### Authenticated Chat (`__init__.py`, `response.py`)
| Method | Path | Description |
|---|---|---|
| GET | `/chat/` | Health check |
| POST | `/chat/response` | Get chatbot response using the authenticated session |
| GET | `/chat/close_session` | Close chat session and clear bot memory |

- Maintains one ChatBot instance per session (stored in-memory)
- Role-based prompt injection: `user` / `team` / `admin`
- Retrieves document context from Pinecone for each query

#### Buyer Chat (`buyer_chat.py`)
| Method | Path | Description |
|---|---|---|
| POST | `/proposal/{proposal_id}/chat` | Buyer chat — no auth required |

- Session-based, isolated per proposal
- Answers buyer questions about the specific proposal

---

### Utility Modules — `utils/`

| File | Purpose |
|---|---|
| `auth.py` | JWT creation/validation, bcrypt password hashing, OAuth2 scheme, admin role check |
| `database.py` | Shared MongoClient plus dual-db helpers (`pravaha` legacy auth, `pravaha_app` newer app flows) and collection accessors for users, chats, proposals, calls, integrations, sync logs, automations, and onboarding |
| `chatbot.py` | LangChain `ConversationalRetrievalChain` with `ConversationBufferMemory`; role-based system prompts |
| `vectorbase.py` | Load PDFs from `input_documents/`, chunk text, generate Cohere embeddings, upsert/query Pinecone |
| `call.py` | VAPI REST API wrapper — initiate calls, poll status, fetch transcripts/summaries |
| `coaching.py` | Analyzes customer utterances in real time, generates sales coaching tips, pushes via WebSocket |
| `bulkEmailSend.py` | SMTP email via Gmail; per-recipient error handling |
| `hubspot.py` | HubSpot OAuth2 flow, contact/deal sync, call record logging |
| `automations.py` | Trigger-based automation execution engine |
| `analytics.py` | Computes pipeline stats, proposal engagement rates, team performance metrics |
| `markdown_to_html.py` | Converts Markdown proposal output to HTML for web display |

---

## Frontend Guide

### Pages

| Route | File | Auth | Description |
|---|---|---|---|
| `/` | `app/page.tsx` | No | Landing page — hero, features, demos |
| `/pricing` | `app/pricing/page.tsx` | No | Pricing plans |
| `/login` | `app/(auth)/login/page.tsx` | No | Login form |
| `/sign-in` | `app/(auth)/sign-in/page.tsx` | No | Sign-in (alternate) |
| `/sign-up` | `app/(auth)/sign-up/page.tsx` | No | Registration |
| `/signup` | `app/(auth)/signup/page.tsx` | No | Signup (alternate) |
| `/onboarding` | `app/onboarding/page.tsx` | Yes | Onboarding flow |
| `/chat` | `app/chat/page.tsx` | Yes | Team sales chat |
| `/salesteam_chatbot` | `app/salesteam_chatbot/page.tsx` | Yes | Dedicated sales-coach route (non-canonical) |
| `/dashboard` | `app/dashboard/page.tsx` | Yes | Dashboard home + analytics |
| `/dashboard/email` | `app/dashboard/email/page.tsx` | Yes | Email campaigns |
| `/dashboard/pdf` | `app/dashboard/pdf/page.tsx` | Yes | PDF upload & management |
| `/dashboard/proposals` | `app/dashboard/proposals/page.tsx` | Yes | Proposals CRUD + AI revisions |
| `/dashboard/settings` | `app/dashboard/settings/page.tsx` | Yes | User/team settings |
| `/dashboard/voice` | `app/dashboard/voice/page.tsx` | Yes | Voice call + coaching |
| `/proposal/[id]` | `app/proposal/[id]/page.tsx` | No | Public buyer proposal + chat |

### Key Components

| Component | Description |
|---|---|
| `AppShell.tsx` | Top-level app layout wrapper |
| `Sidebar.tsx` | Left nav with dashboard links |
| `PromptBox.tsx` | Chat input field with send logic |
| `UserChat.tsx` | Renders conversation messages |
| `intelligence/daily-brief.tsx` | AI-generated daily sales brief |
| `intelligence/next-best-action.tsx` | AI-recommended next action per deal |
| `component/voice-call.tsx` | Voice call UI with coaching display |
| `component/email.tsx` | Email campaign composer |
| `ui/ChatbotResponse.tsx` | Markdown-rendered chatbot message |
| `ui/Spotlight.tsx` / `vortex.tsx` | Hero section animations |

### API Integration

All API calls target the FastAPI backend at `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`). No Next.js API routes are used — all logic lives in the FastAPI backend.

Client wrapper: `src/lib/api.ts` (Axios instance configured for cookie-based auth requests).

---

## Database & Storage

### MongoDB Collections

| Collection | Description |
|---|---|
| `users` | User accounts and credentials in the legacy auth database |
| `chats` | Internal chat session history |
| `proposal` | Legacy singleton proposal storage |
| `proposals` | Modern proposal records with buyer engagement and revision metadata |
| `calls` | Voice call records, summaries, and CRM note data |
| `endpoints` | Tracked API usage per user |
| `integrations` | CRM OAuth tokens and provider connection state |
| `sync_log` | CRM sync history and statuses |
| `onboarding` | User onboarding step completion |
| `agent_actions` | Internal AI or ops action logs |
| `automations` | Automation definitions |
| `automation_runs` | Automation execution history |
| `proposal_revision_suggestions` | AI-generated proposal revision suggestions |
| `daily_briefs` | Cached daily sales intelligence briefs |
| `next_best_actions` | Cached next-best-action recommendations |
| `email_campaigns` | Bulk email campaign records |
| `followup_config` | Proposal follow-up automation settings |

Buyer chat sessions are embedded on proposal documents rather than stored in a standalone `buyer_sessions` collection.

### Pinecone Vector Index

- **Index name**: set via `INDEX_NAME` env var
- **Embeddings**: Cohere (`embed-english-v3.0` or similar)
- **Dimension**: matches Cohere model output (1024)
- **Use**: semantic document search for chatbot context injection

### File Storage (Local)

| Directory | Contents |
|---|---|
| `backend/all_documents/` | Uploaded PDFs, generated HTML/MD/PDF proposals |
| `backend/input_documents/` | PDFs currently selected for Pinecone ingestion |

---

## API Endpoints — Full Reference

### Auth
```
POST   /token                          Login -> auth payload + httpOnly cookie
POST   /register                       Register new user
GET    /me                             Current user info
```

### Chat
```
POST   /chat/response                  Authenticated chat query
GET    /chat/close_session             End chat session
POST   /proposal/{id}/chat             Buyer chat (no auth)
```

### Admin — Documents & Proposals
```
POST   /admin/upload_pdf
POST   /admin/update_selected_docs
GET    /admin/ingest
GET    /admin/get_selected_docs
GET    /admin/get_all_docs
GET    /admin/get_html_from_file
GET    /admin/generate_proposal
GET    /admin/proposals
GET    /admin/proposals/{id}/engagement
DELETE /admin/proposals/{id}
GET    /admin/proposals/{id}/revision-suggestions
POST   /admin/proposals/{id}/revision-suggestions/generate
POST   /admin/proposals/{id}/revision-suggestions/{sid}/apply
POST   /admin/proposals/{id}/regenerate-section
```

### Admin — Communications & Calls
```
POST   /admin/send_bulk_email
POST   /admin/call
GET    /admin/call_status
GET    /admin/get_last_summary
```

### Admin — CRM (HubSpot)
```
GET    /admin/crm/connect
GET    /admin/crm/callback
DELETE /admin/crm/disconnect
GET    /admin/crm/status
GET    /admin/crm/sync_log
POST   /admin/crm/sync/buyer
POST   /admin/crm/sync/call
```

### Admin — Analytics & Intelligence
```
GET    /admin/analytics
GET    /admin/onboarding
POST   /admin/onboarding/step
```

### Real-time
```
WebSocket  /ws/coaching/{call_id}      Live coaching stream
POST       /webhook/vapi               VAPI call transcript webhook
```

---

## Configuration & Environment

### Backend `.env` (see `.env.example`)

```bash
# Auth
SECRET_KEY=                    # JWT signing secret
SESSION_SECRET=                # Session middleware secret

# Database
CONNECTION_STRING=             # MongoDB URI

# LLMs
OPENAI_API_KEY=
GROQ_API_KEY=

# Vector DB
PINECONE_API_KEY=
INDEX_NAME=                    # Pinecone index name

# Embeddings
COHERE_API_KEY=

# Voice (VAPI)
VAPI_API_KEY=
VAPI_MODEL_PROVIDER=groq
VAPI_MODEL_NAME=llama-3.3-70b-versatile
VAPI_VOICE_PROVIDER=azure
VAPI_VOICE_ID=emma
VAPI_WEBHOOK_SECRET=

# Voice (Twilio)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# Email
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=
SMTP_PASSWORD=                 # Gmail App Password

# HubSpot CRM
HUBSPOT_CLIENT_ID=
HUBSPOT_CLIENT_SECRET=
HUBSPOT_REDIRECT_URI=http://localhost:8000/admin/crm/callback

# URLs
API_BASE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000

# LangChain Tracing (optional)
LANGCHAIN_API_KEY=
LANGCHAIN_TRACING_V2=true
```

### Frontend `.env.local` (see `.env.local.example`)

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=Pravaha
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Key Features

1. **AI Sales Chat** — Role-based conversational AI (user / team / admin) with persistent memory and document-grounded responses
2. **RAG Pipeline** — PDF upload → text splitting → Cohere embeddings → Pinecone → context-aware chat
3. **Proposal Engine** — LLM-generated proposals from ingested documents; AI revision suggestions; section regeneration
4. **Buyer Portal** — Public proposal sharing with embedded buyer chat (no auth)
5. **Voice Calls** — VAPI-powered outbound calls; Twilio integration; real-time WebSocket coaching overlay
6. **Bulk Email** — SMTP campaign sender with per-recipient error handling
7. **HubSpot CRM** — OAuth2 integration; contact/deal sync; call record logging
8. **Analytics Dashboard** — Pipeline metrics, engagement tracking, top queries, session analytics, geographic heatmap
9. **Sales Intelligence** — Daily briefs, next-best-action recommendations, deal health scoring, objection analysis
10. **Onboarding Flow** — Step-tracked onboarding with backend persistence

---

## Deployment

### Backend

```bash
cd Pravaha/backend
pip install -r requirements_fixed.txt
uvicorn main:app --reload --port 8000
```

For production (Heroku/Render): `Procfile` is configured.

### Frontend

```bash
cd Pravaha/frontend
npm install
npm run dev       # development (port 3000)
npm run build     # production build
npm run start     # production server
```

---

## File Reference

### Backend Python Files

| File | Lines | Purpose |
|---|---|---|
| `backend/main.py` | ~150 | FastAPI app, auth, WebSocket, VAPI webhook |
| `backend/userbot.py` | - | Standalone bot implementation |
| `routers/admin/__init__.py` | ~155 | Admin route aggregator + core endpoints |
| `routers/admin/upload.py` | ~77 | PDF file upload handler |
| `routers/admin/ingest.py` | ~4 | Pinecone ingestion trigger |
| `routers/admin/generate_proposal.py` | ~148 | Proposal generation engine |
| `routers/admin/proposals.py` | ~387 | Proposal CRUD, revisions, engagement |
| `routers/admin/analytics.py` | ~23 | Analytics endpoint |
| `routers/admin/sendbulk.py` | ~44 | Bulk email sender |
| `routers/admin/call.py` | ~13 | Call initiation & status |
| `routers/admin/crm.py` | ~117 | HubSpot OAuth & sync |
| `routers/admin/intelligence.py` | ~207 | Sales intelligence endpoints |
| `routers/admin/automations.py` | ~89 | Workflow automation |
| `routers/chat/__init__.py` | - | Chat session management |
| `routers/chat/__init__.py` | - | Authenticated chat response, coach route, and session management |
| `routers/chat/buyer_chat.py` | - | Public buyer chat |
| `utils/auth.py` | - | JWT + bcrypt auth |
| `utils/database.py` | - | MongoDB operations |
| `utils/chatbot.py` | - | LangChain chatbot |
| `utils/vectorbase.py` | - | Pinecone operations |
| `utils/call.py` | - | VAPI wrapper |
| `utils/coaching.py` | - | Real-time coaching engine |
| `utils/bulkEmailSend.py` | - | SMTP email sender |
| `utils/hubspot.py` | - | HubSpot CRM wrapper |
| `utils/automations.py` | - | Automation logic |
| `utils/analytics.py` | - | Analytics calculations |
| `utils/markdown_to_html.py` | - | Markdown converter |

### Frontend Pages

| Route | File |
|---|---|
| `/` | `src/app/page.tsx` |
| `/login` | `src/app/(auth)/login/page.tsx` |
| `/sign-in` | `src/app/(auth)/sign-in/page.tsx` |
| `/sign-up` | `src/app/(auth)/sign-up/page.tsx` |
| `/signup` | `src/app/(auth)/signup/page.tsx` |
| `/onboarding` | `src/app/onboarding/page.tsx` |
| `/chat` | `src/app/chat/page.tsx` |
| `/salesteam_chatbot` | `src/app/salesteam_chatbot/page.tsx` |
| `/pricing` | `src/app/pricing/page.tsx` |
| `/dashboard` | `src/app/dashboard/page.tsx` |
| `/dashboard/email` | `src/app/dashboard/email/page.tsx` |
| `/dashboard/pdf` | `src/app/dashboard/pdf/page.tsx` |
| `/dashboard/proposals` | `src/app/dashboard/proposals/page.tsx` |
| `/dashboard/settings` | `src/app/dashboard/settings/page.tsx` |
| `/dashboard/voice` | `src/app/dashboard/voice/page.tsx` |
| `/proposal/[id]` | `src/app/proposal/[id]/page.tsx` |

### Config Files

| File | Purpose |
|---|---|
| `backend/requirements_fixed.txt` | Python deps (170 packages) |
| `backend/.env.example` | Backend env template |
| `backend/Procfile` | Heroku/Render deploy config |
| `frontend/package.json` | Node deps + scripts |
| `frontend/tsconfig.json` | TypeScript config |
| `frontend/next.config.mjs` | Next.js + Turbopack config |
| `frontend/.env.local.example` | Frontend env template |
