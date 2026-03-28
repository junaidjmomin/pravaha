# AGENTS.md — Pravaha AI Sales Platform..

## Project Overview


Pravaha is an AI-powered sales automation platform with a **FastAPI** backend and **Next.js** frontend. It provides role-based AI chat, proposal generation, voice call coaching, CRM integration, email campaigns, and analytics dashboards.

## Repository Structure


```
Pravaha/
├── backend/          # Python FastAPI API server
│   ├── main.py       # Entry point, auth endpoints, VAPI webhook, WebSocket
│   ├── routers/      # Modular API routers (admin/, chat/)
│   ├── utils/        # Business logic & integrations
│   ├── all_documents/ # Uploaded & generated documents
│   └── input_documents/ # Documents selected for RAG ingestion
├── frontend/         # Next.js 16 TypeScript app
│   └── src/
│       ├── app/      # App Router pages
│       ├── components/ # React components (68 files)
│       ├── lib/      # Utilities (API, auth, charts, currency)
│       └── types.ts  # Global TypeScript types
├── SALES_COACH_IMPLEMENTATION.md  # Detailed implementation plan for coaching tab
├── INDEX.md          # Codebase index
└── ABSTRACT.md       # Architecture overview
```

## Tech Stack

| Layer        | Technology                                      |
| ------------ | ----------------------------------------------- |
| Backend      | FastAPI 0.110, Uvicorn, Python 3.9+             |
| Frontend     | Next.js 16, React 18, TypeScript, Tailwind CSS  |
| Database     | MongoDB Atlas (PyMongo 4.7)                      |
| Vector DB    | Pinecone 3.2 + Cohere embed-english-v3.0        |
| LLM          | Groq (llama-3.3-70b-versatile), OpenAI fallback |
| Voice        | VAPI + Twilio                                    |
| CRM          | HubSpot OAuth2                                   |
| Auth         | JWT (python-jose) + bcrypt + OAuth2              |
| UI Library   | shadcn/ui (Radix), ApexCharts, Framer Motion     |

## Key Data Flows

1. **Chat**: User → `/chat/response` → RAG (Pinecone) → Groq LLM → Response
2. **Proposals**: PDFs → `/admin/ingest` → Cohere embeddings → Pinecone → `/admin/generate_proposal` → LLM → Markdown/HTML/PDF
3. **Voice Coaching**: VAPI call → `/webhook/vapi` → coaching analysis → WebSocket `/ws/coaching/{call_id}` → real-time tips
4. **Buyer Engagement**: Buyer opens proposal link → `/proposal/{id}/chat` → tracks views, questions → analytics

## Database

- **Engine**: MongoDB Atlas
- **Database name**: `pravaha` (not `pravaha_app`)
- **13 collections**: users, chats, proposals, calls, endpoints, onboarding, automations, automation_runs, agent_actions, proposal_revision_suggestions, daily_briefs, next_best_actions, email_campaigns

## Environment Variables

Backend requires `.env` with: `SECRET_KEY`, `SESSION_SECRET`, `CONNECTION_STRING`, `OPENAI_API_KEY`, `GROQ_API_KEY`, `PINECONE_API_KEY`, `INDEX_NAME`, `COHERE_API_KEY`, `VAPI_API_KEY`, `VAPI_WEBHOOK_SECRET`, SMTP credentials, and optional HubSpot/LangChain keys.

Frontend requires `.env.local` with: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`, optional Clerk keys.

## Development

```bash
# Backend
cd Pravaha/backend
pip install -r requirements_fixed.txt
uvicorn main:app --reload --port 8000

# Frontend
cd Pravaha/frontend
npm install
npm run dev
```

## Coding Conventions

- **Backend**: Snake_case for Python functions/variables. Routers grouped by domain under `routers/admin/` and `routers/chat/`. All DB ops go through `utils/database.py` singleton `db`.
- **Frontend**: PascalCase React components, kebab-case filenames. shadcn/ui pattern for UI primitives. Chart components use ApexCharts with `base-chart-options.ts` defaults.
- **Auth**: JWT tokens via `POST /token`, validated with `get_current_user()` dependency. Admin routes additionally check `is_admin()`.
- **Error handling**: FastAPI `HTTPException` with appropriate status codes. Frontend uses try/catch with toast notifications.

## Important Notes

- Python 3.13 compatibility: Do NOT use `langchain-pinecone` or `langchain-cohere` — use native `pinecone` and `cohere` SDKs directly (see `utils/vectorbase.py`).
- bcrypt version must be `4.0.1` to avoid passlib compatibility issues.
- Analytics data shapes in `utils/analytics.py` must match exactly what frontend components expect (see component prop types).
- The `Database` class in `utils/database.py` is a singleton — import `db` from there, do not instantiate new `Database()` objects in routers.
