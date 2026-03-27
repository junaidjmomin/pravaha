# Pravaha - Implementation Plan 2

> Generated: 2026-03-26
> Scope: live-code backlog after auditing the current repository
> Authority: source files under `Pravaha/`, not the older snapshot text in `IMPLEMENTATION_PLAN.md`

## Purpose

This plan replaces the stale execution order in the original implementation plan for actual delivery work.

It is based on the code that exists today, so it separates:

- what is already implemented and should not be re-planned
- what is partially implemented and needs completion
- what is still missing
- what is wrong or misleading in the product or docs

## Planning Rules

- Treat live code as the source of truth.
- Do not re-open completed work unless there is a bug or contract mismatch.
- Prefer finishing incomplete core flows over adding new surfaces.
- Keep the old `IMPLEMENTATION_PLAN.md` as historical backlog only.
- Update `INDEX.md` only after the items in the "Docs and Source-of-Truth Cleanup" workstream are completed.

## Live Status Snapshot

| Area | Status | Reality |
|---|---|---|
| Phase 0 - Fix Existing Stubs | Mostly done | Cookie auth, email, voice, sidebar, PDF sanitization, env-backed auth, and tests exist. |
| Phase 1 - Role-Based AI Personas | Partial | Shared role-aware chat is strong; canonical team routing and route guards are still incomplete. |
| Phase 2 - Buyer-Facing Proposal Chat | Partial | Public proposal flow works; proposal-scoped retrieval, richer engagement analysis, and full history persistence are still missing. |
| Phase 3 - Calls + Coaching | Partial | Webhook, websocket coaching, summaries, CRM note, and insights exist; live transcript depth and coaching UX are incomplete. |
| Phase 4 - HubSpot CRM | Mostly done | OAuth, status, sync log, proposal/buyer/call/bulk-email hooks, token refresh, and per-sync controls are live. |
| Phase 5 - Intelligence + Agentic Ops | Mostly done | Daily brief, next-best-action, tracked outcomes, agent-action audit logging, follow-up config, and scheduler exist; a separate OpenClaw-style operator runtime is out of current scope. |
| Phase 6 - Onboarding | Mostly done | The wizard, persistence, step progress, skip flow, and completion state exist; some UX copy and step polish remain. |
| Phase 7 - Pricing + Mobile + Search | Mostly done | Pricing, free trial CTA, comparison table, search, nav, and automation runtime are present; some admin surfaces still mix static and live data. |
| Security / Infra | Partial | Secure-cookie auth and env-backed secrets are live; frontend route guards and some compatibility cleanup remain. |

## Requested Status Mapping for Original Plan Sections

### 1.4 Complete Sales Team Chatbot Page

Status: Partial

| Original task | Live status | Notes |
|---|---|---|
| Build full chat interface | Done | The dedicated team page is implemented at `Pravaha/frontend/src/app/salesteam_chatbot/page.tsx`. |
| Add quick objection templates sidebar | Done | The page includes the planned objections plus extra templates. |
| One-click insert template into chat input | Done | Template buttons call `setInput(prompt)` to insert into the input field for review before sending. |
| Display relevant document snippets alongside AI response | Done | RAG source chunks are rendered as styled cards below each AI coach response. |

### Phase 2 Overall: Buyer-Facing Chat in Proposals

Status: Partial

| Original goal | Live status | Notes |
|---|---|---|
| Each proposal gets a unique shareable URL | Done | Proposal generation returns `proposal_id` and the public route is live. |
| Buyer opens the URL and sees an embedded chat widget | Done | The public proposal page includes the buyer chat widget. |
| Buyer provides name and email, then chats freely | Done | Lead capture and public buyer chat are live. |
| Admin sees a live feed of buyer questions and answers | Partial | Admin can inspect engagement and buyer sessions, but there is no true live feed/streaming admin view. |
| Admin gets notified when a buyer engages | Done | Notifications fire on first buyer chat session and proposal views; admin sidebar shows bell with unread count. |

### 2.1 Backend - Proposal ID and Public Storage

Status: Mostly done

| Original task | Live status | Notes |
|---|---|---|
| Generate UUID for each proposal | Done | Modern proposal generation persists `proposal_id`. |
| Store proposal metadata in MongoDB | Done | The modern proposals collection stores shareable proposal documents and engagement fields. |
| Add public `GET /proposal/{proposal_id}` | Done | Public fetch exists under the buyer chat router. |
| Add admin proposals listing with engagement stats | Done | Admin proposal listing and engagement routes exist. |

### 2.2 Backend - Public Buyer Chat Endpoint

Status: Mostly done

| Original task | Live status | Notes |
|---|---|---|
| Create `POST /proposal/{proposal_id}/chat` with no auth | Done | The no-auth public buyer chat route exists. |
| Accept buyer name, buyer email, and message | Partial | The live schema also requires `session_id`. |
| Store buyer chat in proposal sessions | Done | Buyer messages are stored inside `buyer_sessions` on the proposal document. |
| Sync CRM on first buyer engagement | Done | First-session buyer sync is wired. |
| Keep chat contextual to the proposal | Partial | Retrieval still uses global vector search, not clearly proposal-scoped context. |

## Already Implemented Baseline

These items are already in the product and should be treated as completed baseline, not backlog:

- Secure-cookie auth contract with `/token`, `/logout`, and `/me`.
- Authenticated internal chat with role-aware responses and session scoping by owner plus session.
- Public proposal page with sanitized HTML, lead capture, public buyer chat, and view tracking.
- Admin proposals page with revision suggestions, stale follow-ups, and follow-up trigger controls.
- Voice calling flow with call start, status polling, summary retrieval, websocket coaching tips, CRM note copy, and call insights.
- HubSpot connect, callback, disconnect, status, and sync-log routes.
- Daily brief and next-best-action manager surfaces.
- Automation scheduler, automation state, run history, retry/dead-letter metadata, and settings visibility.
- Five-step onboarding flow with company info, doc upload staging, training, test chat, and proposal sharing.
- Pricing page with transparent tiers, 14-day free trial CTA, comparison table, and FAQ.
- Global command palette and backend search covering documents, proposals, calls, and leads.
- Real regression harness under `Pravaha/TESTING.md` plus backend integration tests.

## Remaining Workstreams

### 1. Role Routing and Access Hardening

Status: Done on 2026-03-26

Completed outcome:

- frontend protected requests now rely on the backend auth cookie only; the stale localStorage bearer-token fallback was removed
- post-login routing is now explicit by role: `user -> /chat`, `team -> /salesteam_chatbot`, and `admin -> /dashboard` or `/onboarding` when onboarding is incomplete
- the frontend edge guard is now implemented through Next 16 `proxy.ts` instead of deprecated `middleware.ts`, covering dashboard, chat, onboarding, sales-team, and auth routes
- auth redirects now preserve a safe `next` target through `/sign-in`, `/sign-up`, and the `/login` and `/signup` aliases instead of dropping the intended destination
- self-serve registration still provisions `role="user"` by design, and that decision is now explicit in backend code rather than accidental behavior

Validation:

- `Pravaha\\backend\\.venv\\Scripts\\python.exe Pravaha\\scripts\\run_regression.py`

#### Files touched

- `Pravaha/frontend/src/lib/auth-client.ts`
- `Pravaha/frontend/src/lib/api.ts`
- `Pravaha/frontend/src/lib/route-access.ts`
- `Pravaha/frontend/src/proxy.ts`
- `Pravaha/frontend/src/app/(auth)/sign-in/page.tsx`
- `Pravaha/frontend/src/app/(auth)/sign-up/page.tsx`
- `Pravaha/frontend/src/app/(auth)/login/page.tsx`
- `Pravaha/frontend/src/app/(auth)/signup/page.tsx`
- `Pravaha/frontend/src/components/auth/SignInForm.tsx`
- `Pravaha/frontend/src/components/auth/SignUpForm.tsx`
- `Pravaha/backend/main.py`

#### Acceptance Criteria Satisfied

- `admin` users now land in the correct post-login path, including onboarding gating.
- `team` users and `user` users now have explicit, different default landing paths instead of an implicit fallback to `/chat`.
- Protected frontend routes redirect cleanly when the session cookie is missing.
- The frontend routing model now matches backend expectations for cookie auth and self-serve role provisioning.
### 2. Proposal Revenue Loop Completion

Status: Done on 2026-03-26

Completed outcome:

- public buyer chat now uses proposal-scoped context instead of the global proposal/vector corpus
- buyer proposal view tracking now records session, referrer, and request IP metadata
- the public proposal page now restores the local buyer transcript after refresh for the same browser session
- the public proposal payload now includes basic branding metadata and the page renders a stronger Pravaha-branded proposal room
- the admin proposal inspector now shows repeated buyer questions, a timeline-style engagement feed, and richer buyer-session summaries

Validation:

- `Pravaha\\backend\\.venv\\Scripts\\python.exe Pravaha\\scripts\\run_regression.py`

#### Files touched

- `Pravaha/backend/routers/chat/buyer_chat.py`
- `Pravaha/backend/utils/database.py`
- `Pravaha/backend/routers/admin/proposals.py`
- `Pravaha/backend/utils/chatbot.py`
- `Pravaha/backend/tests/test_chat_and_buyer_flow.py`
- `Pravaha/backend/tests/test_admin_workflows.py`
- `Pravaha/frontend/src/app/proposal/[id]/page.tsx`
- `Pravaha/frontend/src/app/dashboard/proposals/page.tsx`

#### Acceptance Criteria Satisfied

- Buyer questions on one proposal cannot pull unrelated proposal context.
- Reloading the public proposal page restores the local buyer chat transcript for that session.
- Proposal engagement surfaces show more than just session cards and a latest-activity row.
- Public proposal presentation matches the intended brand treatment.

### 3. Calls and Coaching Depth

Status: Done on 2026-03-26

Completed outcome:

- VAPI webhook transcript chunks now persist into the live call record instead of disappearing after coaching analysis
- the active rep websocket now receives both live transcript events and coaching-tip events
- `/admin/call_status` now exposes live transcript state alongside the polling status payload
- the voice page now renders a dedicated live transcript feed separate from the post-call summary
- the coaching panel now supports a collapsed state with a visible new-tip badge while minimized

Validation:

- `Pravaha\\backend\\.venv\\Scripts\\python.exe Pravaha\\scripts\\run_regression.py`

#### Files touched

- `Pravaha/backend/main.py`
- `Pravaha/backend/utils/call.py`
- `Pravaha/backend/utils/database.py`
- `Pravaha/backend/tests/test_realtime_and_optional_live_providers.py`
- `Pravaha/backend/tests/test_database_calls.py`
- `Pravaha/frontend/src/components/component/voice-call.tsx`

#### Acceptance Criteria Satisfied

- Live coaching and live transcript behavior are clearly separated from post-call summaries.
- The frontend can show a real-time transcript feed when available.
- Coaching remains usable when the panel is collapsed.

### 4. CRM Completion and Traceability

Status: Done on 2026-03-26

Completed outcome:

- the real bulk-email send path now returns campaign persistence metadata and best-effort CRM sync results instead of silently dropping that traceability
- HubSpot OAuth callback now persists `expires_at` correctly and uses the configured app database instead of a brittle literal
- live HubSpot sync paths now auto-refresh expired access tokens on demand before proposal, buyer, call, or bulk-email activity is logged
- admin settings now exposes real per-sync CRM controls backed by persisted preferences instead of static descriptive cards
- CRM status now reports token lifecycle and effective sync settings so operators can see what will happen before the next sync event

Validation:

- `Pravaha\\backend\\.venv\\Scripts\\python.exe Pravaha\\scripts\\run_regression.py`
- `Pravaha\\backend\\.venv\\Scripts\\python.exe -m unittest discover Pravaha\\backend\\tests -v`

#### Files touched

- `Pravaha/backend/routers/admin/crm.py`
- `Pravaha/backend/utils/bulkEmailSend.py`
- `Pravaha/backend/routers/admin/sendbulk.py`
- `Pravaha/backend/utils/database.py`
- `Pravaha/backend/utils/hubspot.py`
- `Pravaha/frontend/src/app/dashboard/settings/page.tsx`
- `Pravaha/backend/tests/test_admin_workflows.py`
- `Pravaha/backend/tests/test_database_calls.py`

#### Acceptance Criteria Satisfied

- Sending bulk email writes campaign records to MongoDB.
- Bulk email activity appears in sync logs when CRM sync is enabled.
- Token refresh is exercised by live code, not only defined as a helper.
- Settings can show and control the effective sync behavior, not just describe it.

### 5. Intelligence and Agentic Ops Completion

Status: Done on 2026-03-26

Completed outcome:

- daily brief and next-best-action now use cached records by default and log generation plus follow-on actions into `agent_actions`
- next-best-action now supports tracked operator events for open-workflow and copy actions, and those tracked events surface follow-on signals back into the recommendation payload
- team chat now exposes next-best-action directly inside the rep-facing side panel through authenticated `/chat/next_best_action` routes
- proposal engagement now reports follow-up outcomes and post-revision engagement outcomes instead of stopping at "sent" or "applied"
- proposal revision apply/dismiss and follow-up send flows now write auditable `proposal_ops` agent-action records
- the separate OpenClaw-style operator runtime is explicitly out of scope for this implementation pass; `agent_actions` remains the audit/event ledger for intelligence and proposal ops flows

Validation:

- `Pravaha\\backend\\.venv\\Scripts\\python.exe Pravaha\\scripts\\run_regression.py`
- `Pravaha\\backend\\.venv\\Scripts\\python.exe -m unittest discover Pravaha\\backend\\tests -v`

#### Files touched

- `Pravaha/backend/routers/admin/intelligence.py`
- `Pravaha/backend/routers/admin/proposals.py`
- `Pravaha/backend/routers/chat/__init__.py`
- `Pravaha/backend/utils/database.py`
- `Pravaha/backend/tests/test_admin_workflows.py`
- `Pravaha/backend/tests/test_chat_and_buyer_flow.py`
- `Pravaha/backend/tests/test_database_calls.py`
- `Pravaha/frontend/src/app/chat/page.tsx`
- `Pravaha/frontend/src/app/dashboard/proposals/page.tsx`
- `Pravaha/frontend/src/components/intelligence/next-best-action.tsx`

#### Acceptance Criteria Satisfied

- Recommendation systems can show both the action history and the follow-on signals after those actions.
- `agent_actions` is actively used as the auditable event ledger for intelligence and proposal-ops actions, and the separate operator-runtime idea is explicitly not in scope for this pass.
- Rep-facing chat surfaces now expose the recommendation flow instead of keeping it dashboard-only.

### 6. UI and Product Correctness Cleanup

Status: Done on 2026-03-26

Completed outcome:

- public proposal copy now explicitly describes browser-local transcript persistence instead of over-claiming broader chat restoration
- the dashboard `Deal Actions` toy widget has been replaced with a live ops queue derived from real analytics and call-intelligence data
- onboarding copy no longer describes real upload/training/share steps as placeholders or implied invite-sending behavior that does not exist
- stale mojibake KPI fallbacks in the dashboard were removed so missing values do not render as broken punctuation

Validation:

- `Pravaha\\backend\\.venv\\Scripts\\python.exe Pravaha\\scripts\\run_regression.py`

#### Files touched

- `Pravaha/frontend/src/app/proposal/[id]/page.tsx`
- `Pravaha/frontend/src/app/dashboard/page.tsx`
- `Pravaha/frontend/src/components/analytics/to-do-list.tsx`
- `Pravaha/frontend/src/app/onboarding/page.tsx`

#### Acceptance Criteria Satisfied

- UI text now matches the real browser-local behavior of the buyer proposal room.
- The admin action card is derived from live data instead of a static checkbox list pretending to be operational.
- Onboarding text no longer frames real steps as placeholder flows.

### 7. Docs and Source-of-Truth Cleanup

Status: Done on 2026-03-26

Completed outcome:

- the root historical `IMPLEMENTATION_PLAN.md` now explicitly points engineers to `implementation_2.md` as the live execution tracker
- `INDEX.md` now reflects the current auth contract and the live authenticated chat route location instead of pointing readers at stale session/token descriptions
- `Pravaha/AGENTS.md` now points contributors at the maintained regression harness instead of claiming there is no test suite
- `Pravaha/frontend/AGENTS.md` now reflects cookie-backed auth, the canonical internal chat surface, and the current frontend verification path

Validation:

- `Pravaha\\backend\\.venv\\Scripts\\python.exe Pravaha\\scripts\\run_regression.py`

#### Files touched

- `IMPLEMENTATION_PLAN.md`
- `INDEX.md`
- `Pravaha/AGENTS.md`
- `Pravaha/frontend/AGENTS.md`

#### Acceptance Criteria Satisfied

- A new engineer can now read the core docs without being sent to removed auth/token assumptions or stale chat-route locations.
- The historical backlog and the live implementation tracker are now explicitly separated.

## Previously Missing Features — Now Implemented

### 8. Buyer Engagement Notifications

Status: Done on 2026-03-27

Completed outcome:

- MongoDB `notifications` collection with create, list, unread-count, mark-read, and mark-all-read methods
- Admin REST endpoints at `/admin/notifications/` for listing, reading, and bulk-read-all
- Buyer chat creates a notification on first session engagement (buyer name, email, proposal title)
- Proposal view tracking creates a notification when someone opens a proposal link
- Sidebar notification bell with unread badge, 30-second polling, and a flyout panel showing recent notifications
- Clicking a notification navigates to the proposals dashboard

#### Files touched

- `Pravaha/backend/utils/database.py`
- `Pravaha/backend/routers/admin/notifications.py` (NEW)
- `Pravaha/backend/routers/admin/__init__.py`
- `Pravaha/backend/routers/chat/buyer_chat.py`
- `Pravaha/frontend/src/components/Sidebar.tsx`

### 9. Sales Team Document Snippet Assist

Status: Done on 2026-03-27

Completed outcome:

- AI coach responses on `/salesteam_chatbot` now display relevant document snippets below the response bubble
- Sources from the RAG pipeline (already returned by the `/chat/coach` endpoint) are rendered as styled cards
- Long source texts are truncated to 200 characters with ellipsis

#### Files touched

- `Pravaha/frontend/src/app/salesteam_chatbot/page.tsx`

## Explicitly Wrong or Misleading Today

- No open product contradictions remain after the routing, notification, and sales-team completion passes.

## Execution Order

1. Role Routing and Access Hardening
2. Proposal Revenue Loop Completion
3. Calls and Coaching Depth
4. CRM Completion and Traceability
5. Intelligence and Agentic Ops Completion
6. UI and Product Correctness Cleanup
7. Docs and Source-of-Truth Cleanup

## Validation Matrix

Run these after each major workstream, not just at the end:

- Backend regression:
  - `Pravaha\\backend\\.venv\\Scripts\\python.exe Pravaha\\scripts\\run_regression.py --backend-only`
- Full backend test suite:
  - `Pravaha\\backend\\.venv\\Scripts\\python.exe -m unittest discover Pravaha\\backend\\tests -v`
- Frontend lint:
  - `cd Pravaha\\frontend && npm run lint`
- Frontend build:
  - `cd Pravaha\\frontend && npm run build`
- Targeted manual verification:
  - sign-in and role routing
  - public proposal open, view, lead capture, buyer chat refresh behavior
  - call start, live coaching, summary refresh, transcript behavior
  - HubSpot connect/status/disconnect and sync-log visibility
  - bulk email send path and campaign persistence once implemented

## Definition of Done for This Plan

This plan is complete only when:

- there is a single clear role-routing model
- the proposal revenue loop is context-safe and engagement-rich
- calls/coaching have clear live versus post-call behavior
- CRM traceability includes bulk email and real token-refresh behavior
- intelligence features can measure impact instead of only suggesting actions
- docs reflect the live codebase rather than stale backlog text

