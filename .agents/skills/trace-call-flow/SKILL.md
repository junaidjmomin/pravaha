---
name: trace-call-flow
description: Use for Pravaha's outbound call, live coaching, webhook, summary, CRM-note, and follow-up automation flow. Trace the full path from the frontend dial action through VAPI/Twilio, webhook processing, WebSocket coaching, persistence, and downstream CRM or automation logic.
---

# Trace Call Flow

Treat call work as a multi-hop system. Do not debug only the UI or only the webhook; the useful truth lives in the full chain.

## Workflow

1. Start from the frontend caller

- Read `Pravaha/frontend/src/components/component/voice-call.tsx`.
- Capture the request payload sent to `/admin/call`:
  - `phone_number`
  - `script`
  - `context`
- Note the follow-up paths:
  - `/admin/call_status`
  - `/admin/get_last_summary`
  - `ws/coaching/{call_id}`

2. Trace the admin route layer

- `Pravaha/backend/routers/admin/__init__.py`
- `Pravaha/backend/routers/admin/call.py`

Confirm which wrapper calls which utility function before editing anything.

3. Trace the core call engine

- `Pravaha/backend/utils/call.py`

Key responsibilities:

- VAPI phone call creation
- status fetch
- summary normalization
- objection and buying-signal extraction
- CRM note generation
- persistence of call summaries

4. Trace real-time coaching

- WebSocket endpoint: `Pravaha/backend/main.py`
- VAPI webhook endpoint: `Pravaha/backend/main.py`
- coaching analyzer: `Pravaha/backend/utils/coaching.py`

The webhook receives transcript chunks, analyzes the latest utterance, and pushes coaching tips to the active WebSocket session.

5. Trace downstream systems

- CRM note and HubSpot payloads: `Pravaha/backend/utils/hubspot.py`
- call persistence and recent insights: `Pravaha/backend/utils/database.py`
- automation follow-up logic: `Pravaha/backend/utils/automations.py`
- manager insights and next-best-action summaries: `Pravaha/backend/routers/admin/intelligence.py`

## Change Rules

- Keep request and response keys stable unless you update the frontend and the backend together.
- Do not rename VAPI, Twilio, or webhook env vars casually; they are externally configured surfaces.
- If you touch `call_id`, status naming, or summary fields, verify every consumer:
  - voice-call UI
  - summary fetch
  - CRM note generation
  - automation outputs
  - intelligence summaries

## Verification

- Minimal useful verification for call work:
  - inspect the frontend request and the backend wrapper
  - verify the normalized summary shape in `utils/call.py`
  - verify the WebSocket path still matches the frontend
  - verify any edited downstream consumer still reads the same fields

## Typical Files In Scope

- `Pravaha/frontend/src/components/component/voice-call.tsx`
- `Pravaha/backend/routers/admin/call.py`
- `Pravaha/backend/routers/admin/__init__.py`
- `Pravaha/backend/main.py`
- `Pravaha/backend/utils/call.py`
- `Pravaha/backend/utils/coaching.py`
- `Pravaha/backend/utils/hubspot.py`
- `Pravaha/backend/utils/automations.py`
- `Pravaha/backend/utils/database.py`
