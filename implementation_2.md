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
| Phase 5 - Intelligence + Agentic Ops | Partial | Daily brief, next-best-action, revision suggestions, follow-up config, and scheduler exist; agent-sidecar and impact tracking do not. |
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
| One-click insert template into chat input | Not done | Template buttons currently send immediately instead of inserting into the input. |
| Display relevant document snippets alongside AI response | Not done | There is no document-snippet panel on the dedicated team page. |

### Phase 2 Overall: Buyer-Facing Chat in Proposals

Status: Partial

| Original goal | Live status | Notes |
|---|---|---|
| Each proposal gets a unique shareable URL | Done | Proposal generation returns `proposal_id` and the public route is live. |
| Buyer opens the URL and sees an embedded chat widget | Done | The public proposal page includes the buyer chat widget. |
| Buyer provides name and email, then chats freely | Done | Lead capture and public buyer chat are live. |
| Admin sees a live feed of buyer questions and answers | Partial | Admin can inspect engagement and buyer sessions, but there is no true live feed/streaming admin view. |
| Admin gets notified when a buyer engages | Not done | No real engagement-notification layer exists. |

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


I need clarification on your request. 

The `$SELECTION_PLACEHOLDER$` appears to be a marker location in the **"1. Role Routing and Access Hardening"** section where you want me to insert the "Completed outcome" and "Validation" content you've provided.

However, your question "why?" is ambiguous. Are you asking:

1. **Why place this content there?** — Because the placeholder marks where workstream 1's completion status should go, parallel to workstream 2's "Completed outcome" structure.

2. **Why these specific changes?** — That's a product/architecture decision, not editorial.

3. **Something else?** — Please clarify.

If you want me to **replace the placeholder with your provided text**, I can do that. Just confirm:
- Should the "Completed outcome" and "Validation" subsections replace `$SELECTION_PLACEHOLDER$` entirely?
- Should I keep the existing "#### Tasks" and "#### Acceptance Criteria" sections that follow?


#### Why this is still open

- The app has role-aware UI, but it still routes every non-admin user to `/chat`.
- There is no formal frontend guard layer for protected routes.
- The dedicated sales-team page is not the canonical role destination.
- New registrations still default to role `user`.

#### Files to inspect first

- `Pravaha/frontend/src/lib/auth-client.ts`
- `Pravaha/frontend/src/app/(auth)/sign-in/page.tsx`
- `Pravaha/frontend/src/app/chat/page.tsx`
- `Pravaha/frontend/src/app/salesteam_chatbot/page.tsx`
- `Pravaha/frontend/src/app/dashboard/layout.tsx`
- `Pravaha/frontend/src/app/chat/layout.tsx`
- `Pravaha/backend/main.py`

#### Tasks

- Make the canonical post-login destination explicit for each role.
- Decide whether `/chat` remains the canonical internal surface or whether the dedicated team route becomes canonical.
- Add a frontend route-guard strategy for dashboard/chat/settings/onboarding flows.
- Ensure protected-route UX does not rely only on backend 401 responses.
- Decide whether registration should continue creating only `user` accounts or whether role provisioning needs an explicit admin/team path.

#### Acceptance Criteria

- `admin` users always land in the right post-login path.
- `team` users have one canonical landing path, not two overlapping surfaces.
- Protected frontend routes redirect cleanly when the session is missing.
- The role model is reflected consistently in frontend routing and backend expectations.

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

#### Why this is still open

- Daily brief and next-best-action exist, but impact tracking does not.
- Proposal revision suggestions are heuristic keyword buckets, not richer clustering or reasoning.
- The `agent_actions` foundation exists in MongoDB, but there is no operator runtime using it.
- Next-best-action is not surfaced inside the rep/team chat experience.

#### Files to inspect first

- `Pravaha/backend/routers/admin/intelligence.py`
- `Pravaha/backend/routers/admin/proposals.py`
- `Pravaha/backend/utils/database.py`
- `Pravaha/backend/utils/automations.py`
- `Pravaha/frontend/src/app/dashboard/page.tsx`
- `Pravaha/frontend/src/app/chat/page.tsx`
- `Pravaha/frontend/src/components/intelligence/next-best-action.tsx`

#### Tasks

- Add outcome tracking for:
  - applied proposal revisions
  - follow-up sends
  - next-best-action recommendations
- Decide whether revision suggestions should remain heuristic or move to model-assisted grouping.
- Decide whether the OpenClaw-style operator remains in scope.
- If it remains in scope, build the actual runtime and audit loop around `agent_actions`.
- Surface next-best-action in the rep-facing chat experience if that remains part of the product promise.

#### Acceptance Criteria

- Recommendation systems can show whether actions were taken and what happened after.
- `agent_actions` is either actively used by a real operator runtime or explicitly dropped from the product scope.
- Rep-facing surfaces expose the most relevant operational recommendation flow.

### 6. UI and Product Correctness Cleanup

#### Why this is still open

- Some current UI copy is misleading.
- Some operational widgets are still static even though the surrounding surface looks live.
- Some onboarding copy still calls parts of the flow a placeholder.

#### Files to inspect first

- `Pravaha/frontend/src/app/proposal/[id]/page.tsx`
- `Pravaha/frontend/src/app/dashboard/page.tsx`
- `Pravaha/frontend/src/components/analytics/to-do-list.tsx`
- `Pravaha/frontend/src/app/onboarding/page.tsx`

#### Tasks

- Remove or correct misleading buyer-chat persistence copy.
- Replace static dashboard to-do data with live operational data, or relabel it clearly as demo/sample data.
- Remove placeholder wording from onboarding steps that are now part of the real product path.

#### Acceptance Criteria

- UI text matches actual behavior.
- No admin widget looks live while using only hardcoded data unless it is explicitly labeled as sample/demo content.

### 7. Docs and Source-of-Truth Cleanup

#### Why this is still open

- `IMPLEMENTATION_PLAN.md` is partially stale relative to the live app.
- `INDEX.md` contains route and architecture drift.
- `Pravaha/AGENTS.md` still says there is no maintained automated test suite.
- Some frontend/backend instructions still describe old auth behavior.

#### Files to update after implementation work

- `IMPLEMENTATION_PLAN.md`
- `INDEX.md`
- `Pravaha/AGENTS.md`
- `Pravaha/frontend/AGENTS.md`
- any duplicate non-authoritative index/plan copies that still drift from the live code

#### Tasks

- Regenerate the index from the live route/module structure.
- Mark stale historical docs clearly if they are being kept.
- Update docs to reflect:
  - secure-cookie auth
  - real test harness availability
  - current route locations
  - actual completed pricing/onboarding/features

#### Acceptance Criteria

- A new engineer can read the docs without being sent to removed files or obsolete auth flows.
- The docs distinguish historical backlog from live implementation state.

## Explicitly Missing Features

These are not just incomplete; they are absent or effectively absent in the live app:

- persistent buyer chat history on the public proposal page
- richer proposal engagement view such as a question-summary panel or word-cloud equivalent
- collapsed coaching badge/notifier UX
- impact tracking for proposal revisions, follow-ups, and next-best-action outcomes
- runtime use of the `agent_actions` operator foundation
- a formal frontend route-guard layer

## Explicitly Wrong or Misleading Today

- The public proposal page claims chat history stays tied to the browser session, but only lead/session identifiers persist.
- The dashboard to-do widget looks operational but uses static tasks.
- The old implementation plan still marks some already-built pricing/onboarding items as pending.
- `Pravaha/AGENTS.md` still says there is no maintained automated test suite.
- Some docs still point at outdated route locations rather than the live files.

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
