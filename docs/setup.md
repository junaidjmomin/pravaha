# Local Setup and Configuration

Start with the two-terminal workflow in the [README](../README.md). Never commit populated environment files.

## Runtime

- Node.js 20.9+ for the Next.js 16 frontend.
- Python 3.11 matches the checked-in backend runtime configuration.
- MongoDB reachable by the backend.
- Pandoc for document conversion paths that invoke it.

The development instructions use `requirements_fixed.txt`. The legacy deployment files still reference `requirements.txt`; reconcile and test those manifests before deploying.

## Backend Configuration

Copy `Pravaha/backend/.env.example` to `.env`, then configure the features you need.

| Variables | Used for |
| --- | --- |
| `SECRET_KEY`, `SESSION_SECRET` | Signing authentication/session state; generate independent random values. |
| `CONNECTION_STRING` | MongoDB connection; URL-encode credentials with reserved characters. |
| `LEGACY_DB_NAME`, `APP_DB_NAME` | Legacy/auth and application databases. |
| `GROQ_API_KEY` | Chat, coaching and generation. |
| `PINECONE_API_KEY`, `INDEX_NAME`, `COHERE_API_KEY` | Document embeddings and retrieval. |
| `VAPI_API_KEY`, `VAPI_MODEL_*`, `VAPI_VOICE_*` | Vapi private server key and inline assistant configuration. |
| `VAPI_WEBHOOK_SECRET`, `API_BASE_URL` | Verified callbacks to the publicly reachable backend. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | Outbound call telephony. |
| `SMTP_SERVER`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD` | Sending email campaigns. |
| `HUBSPOT_CLIENT_ID`, `HUBSPOT_CLIENT_SECRET`, `HUBSPOT_REDIRECT_URI` | HubSpot OAuth integration. |
| `LANGCHAIN_API_KEY` | Current proposal-generation module initializes tracing; configure if exercising this path. |
| `ALLOWED_ORIGINS`, `FRONTEND_URL` | Frontend origin and redirect configuration. |

Create a Pinecone index compatible with Cohere `embed-english-v3.0` embeddings (1,024 dimensions). Use product documents that you have permission to process.

The current chat and proposal code uses Groq. An OpenAI API key is not a prerequisite for those paths. A Vapi provider key is configured on Vapi's side; the backend Groq key is not automatically forwarded to Vapi.

Some backend modules initialize provider clients at import time, so missing provider configuration can prevent API startup even if you only intend to explore another feature.

## Frontend Configuration

Copy `Pravaha/frontend/.env.local.example` to `.env.local`. Local defaults are:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=Pravaha
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

The current sign-up form calls the backend registration flow. Clerk is not installed in the current frontend package manifest.

## Try the Product

1. Start the frontend to inspect the landing, pricing and sign-in screens.
2. Configure the backend and MongoDB for registration and authenticated pages.
3. Upload product PDFs and ingest them before testing document-backed questions.
4. Generate a proposal, open its public URL and inspect buyer engagement.
5. Configure optional CRM, voice and SMTP providers only for flows you intend to run.

The optional `backend/seed.py` script creates synthetic demo data and accounts. Run it only against a dedicated demo database after reviewing its defaults; its reset mode removes seeded data.

## Testing

See [TESTING.md](../Pravaha/TESTING.md) for the smoke and integration suite. Test databases use temporary names, but provider calls can still consume credits. Live email and phone tests require explicit environment switches.

## Screenshots

The images in `docs/images/` are captures of the local frontend. No provider-backed results or customer data are implied by those images.
