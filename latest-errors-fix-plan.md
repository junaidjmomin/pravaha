# Documentation Errors — Fix Plan

> **Generated**: 2026-03-26
> **Scope**: All `.md` files in the Pravaha repository
> **Method**: Full audit comparing documentation claims against actual codebase

---

## Issue 1: Wrong bcrypt versions

### Files
- `AGENTS.md` (root, line 85)
- `Pravaha/backend/AGENTS.md` (line 174)

### Problem
Both files state bcrypt must be pinned to `4.0.1` for passlib compatibility.

### Why it is incorrect
`requirements_fixed.txt` has `bcrypt==4.1.2`. The root `INDEX.md` also correctly lists `4.1.2`.

### Current text
```
bcrypt version must be 4.0.1 to avoid passlib compatibility issues.
```

### Fixed text
```
bcrypt version must be 4.1.2 to avoid passlib compatibility issues.
```

---

## Issue 2: Wrong database name claim

### File
- `AGENTS.md` (root, line 52)

### Problem
States `Database name: pravaha (not pravaha_app)` — implies only one DB name is used and `pravaha_app` is wrong.

### Why it is incorrect
The codebase uses **both** names. `utils/database.py` defines:
```python
LEGACY_DB_NAME = os.getenv("LEGACY_DB_NAME", "pravaha")
APP_DB_NAME = os.getenv("APP_DB_NAME", "pravaha_app")
```
Auth uses `pravaha`. Most newer routers (proposals, CRM, intelligence, automations) use `pravaha_app`. The `Pravaha/AGENTS.md` correctly documents this dual-name situation.

### Current text
```
- **Database name**: `pravaha` (not `pravaha_app`)
```

### Fixed text
```
- **Database names**: `pravaha` (legacy auth singleton) and `pravaha_app` (newer flows — proposals, CRM, intelligence, automations). See `Pravaha/AGENTS.md` compatibility notes for details.
```

---

## Issue 3: Wrong Database singleton advice

### File
- `AGENTS.md` (root, line 87)

### Problem
States the `Database` class is a singleton and routers should import `db` rather than instantiate new objects.

### Why it is incorrect
The codebase has **40+ direct `Database()` instantiations** across routers and utils. Two singletons are exported (`db` for legacy, `app_db` for newer flows), but most router code instantiates `Database(APP_DB_NAME)` directly. This is the established pattern, not a mistake.

### Current text
```
- The `Database` class in `utils/database.py` is a singleton — import `db` from there, do not instantiate new `Database()` objects in routers.
```

### Fixed text...
```
- `utils/database.py` exports two singletons: `db` (legacy `pravaha` DB) and `app_db` (`pravaha_app` DB). Many routers also instantiate `Database(APP_DB_NAME)` directly — this is the established pattern. See `Pravaha/AGENTS.md` for dual-database compatibility notes.
```

---

## Issue 4: Wrong LLM model name in multiple files

### Files
- `AGENTS.md` (root, line 36) — says `llama-3.3-70b-versatile`
- `Pravaha/backend/AGENTS.md` (line 166 context) — says `Llama3-8b-8192`
- `ABSTRACT.md` (lines 25, 112, 152) — says `Llama3-8b-8192` and `Llama3-8b`
- `Pravaha/INDEX.md` (line 73 area) — says `Llama3-8b`

### Problem
Multiple different incorrect model names across documentation.

### Why it is incorrect
`utils/chatbot.py` line 64 shows the actual default:
```python
def __init__(self, temperature=0, model_name="llama-3.1-8b-instant", role="user"):
```

### Current text (varies by file)
```
Groq (llama-3.3-70b-versatile)
Groq (Llama3-8b-8192)
Groq Llama3-8b
```

### Fixed text (all files)
```
Groq (llama-3.1-8b-instant)
```

---

## Issue 5: Wrong Next.js version in `ABSTRACT.md` and `Pravaha/INDEX.md`

### Files
- `ABSTRACT.md` (lines 34, 199) — says `Next.js 14` and `14.2.3`
- `Pravaha/INDEX.md` (line 52 area) — says `Next.js 14.2.3`

### Problem
Both files reference the old Next.js version.

### Why it is incorrect
`package.json` has `"next": "^16.2.0"`. The root `INDEX.md` and `architecture.md` correctly say `16.2`.

### Current text
```
Next.js 14       (ABSTRACT.md)
Next.js 14.2.3   (ABSTRACT.md, Pravaha/INDEX.md)
```

### Fixed text
```
Next.js 16.2.
```

---

## Issue 6: Wrong Cohere embedding dimension in `ABSTRACT.md`

### File
- `ABSTRACT.md` (line 224 area)

### Problem
States Cohere embedding dimension is `4096-d`.

### Why it is incorrect
Cohere `embed-english-v3.0` produces 1024-dimensional vectors. The root `INDEX.md` correctly says 1024. The code in `utils/vectorbase.py` uses `embed-english-v3.0` without overriding the dimension.

### Current text
```
│  │ Cohere  │Embeddings│  │ Pinecone │            │
│  │Embeddings│  │ Vector   │            │
│  │ (4096-d) │  │ Database │            │
```

### Fixed text
```
│  │ Cohere  │Embeddings│  │ Pinecone │            │
│  │Embeddings│  │ Vector   │            │
│  │ (1024-d) │  │ Database │            │
```

---

## Issue 7: Wrong chart filenames in `Pravaha/frontend/AGENTS.md`

### File
- `Pravaha/frontend/AGENTS.md` (lines 44–55)

### Problem
Lists chart files without the `-chart` suffix.

### Why it is incorrect
Actual filenames on disk all include the `-chart` suffix:

| Documented (wrong) | Actual (correct) |
|---|---|
| `actionless-area.tsx` | `actionless-area-chart.tsx` |
| `actionless-bar.tsx` | `actionless-bar-chart.tsx` |
| `actionless-donut.tsx` | `actionless-donut-chart.tsx` |
| `actionless-line.tsx` | `actionless-line-chart.tsx` |
| `area.tsx` | `area-chart.tsx` |
| `background-bar.tsx` | `background-bar-chart.tsx` |
| `bar.tsx` | `bar-chart.tsx` |
| `donut.tsx` | `donut-chart.tsx` |
| `line.tsx` | `line-chart.tsx` |
| `pie.tsx` | `pie-chart.tsx` |
| `radial-bar.tsx` | `radial-bar-chart.tsx` |

### Fixed text
```
│   ├── charts/                   # ApexCharts wrappers (11 files)
│   │   ├── actionless-area-chart.tsx
│   │   ├── actionless-bar-chart.tsx
│   │   ├── actionless-donut-chart.tsx
│   │   ├── actionless-line-chart.tsx
│   │   ├── area-chart.tsx
│   │   ├── background-bar-chart.tsx
│   │   ├── bar-chart.tsx
│   │   ├── donut-chart.tsx
│   │   ├── line-chart.tsx
│   │   ├── pie-chart.tsx
│   │   └── radial-bar-chart.tsx
```

---

## Issue 8: Wrong analytics component filename in `Pravaha/frontend/AGENTS.md`

### File
- `Pravaha/frontend/AGENTS.md` (line 32)

### Problem
Lists `avg-positions.tsx`.

### Why it is incorrect
The actual file on disk is `average-positions.tsx`.

### Current text
```
│   │   ├── avg-positions.tsx     # Proposals stat badge
```

### Fixed text
```
│   │   ├── average-positions.tsx # Proposals stat badge
```

---

## Issue 9: Wrong pip requirements filename in `Pravaha/frontend/README.md`

### File
- `Pravaha/frontend/README.md` (line 25)

### Problem
Backend setup instructions say `pip install -r requirements.txt`.

### Why it is incorrect
The actual file is `requirements_fixed.txt`. Every other doc in the repo uses the correct name.

### Current text
```bash
pip install -r requirements.txt
```

### Fixed text
```bash
pip install -r requirements_fixed.txt
```

---

## Issue 10: Legacy product name "CLEO" in root `IMPLEMENTATION_PLAN.md`

### File
- `IMPLEMENTATION_PLAN.md` (root, lines 1–2 and line 34)

### Problem
Title reads `# CLEO — Implementation Plan`. USP table row 6 also says `CLEO takes 30 minutes`.

### Why it is incorrect
The product was renamed to Pravaha. All other files use Pravaha. The `Pravaha/IMPLEMENTATION_PLAN.md` already uses `pravaha`.

### Current text
```
# CLEO — Implementation Plan
...
| 6 | 30-Minute Onboarding Wizard | Drift takes days; CLEO takes 30 minutes |
```

### Fixed text
```
# Pravaha — Implementation Plan
...
| 6 | 30-Minute Onboarding Wizard | Drift takes days; Pravaha takes 30 minutes |
```

---

## Issue 11: Inconsistent package manager in root `INDEX.md`

### File
- `INDEX.md` (root, lines 710–715)

### Problem
Frontend deployment section uses `yarn` commands.

### Why it is incorrect
`package.json` defines `npm` scripts. The frontend `README.md`, all `AGENTS.md` files, and `ABSTRACT.md` all use `npm install` / `npm run dev`.

### Current text
```bash
cd Pravaha/frontend
yarn install
yarn dev          # development (port 3000)
yarn build        # production build
yarn start        # production server
```

### Fixed text
```bash
cd Pravaha/frontend
npm install
npm run dev       # development (port 3000)
npm run build     # production build
npm run start     # production server
```

---

## Issue 12: Phantom `lib/types.ts` entry in root `INDEX.md`

### File
- `INDEX.md` (root, line 350)

### Problem
Directory structure lists `types.ts` under `src/lib/`.

### Why it is incorrect
No `types.ts` exists inside `src/lib/`. The actual file is `src/types.ts`, which is already correctly listed separately at line 352.

### Current text
```
│   ├── lib/                         ← utility libraries
│   │   ├── api.ts
│   │   ├── auth-client.ts
│   │   ├── base-chart-options.ts
│   │   ├── currency.ts
│   │   ├── events.ts
│   │   ├── utils.ts
│   │   └── types.ts                 ← shared TypeScript types
```

### Fixed text
```
│   ├── lib/                         ← utility libraries
│   │   ├── api.ts
│   │   ├── auth-client.ts
│   │   ├── base-chart-options.ts
│   │   ├── currency.ts
│   │   ├── events.ts
│   │   └── utils.ts
```

---

## Issue 13: Incomplete MongoDB collections list in root `INDEX.md`

### File
- `INDEX.md` (root, lines 522–529)

### Problem
Lists only 5 collections: `chats`, `proposals`, `endpoints`, `buyer_sessions`, `onboarding`.

### Why it is incorrect
Root `AGENTS.md` correctly identifies 13 collections. The code creates and uses all of them: `users`, `chats`, `proposals`, `calls`, `endpoints`, `onboarding`, `automations`, `automation_runs`, `agent_actions`, `proposal_revision_suggestions`, `daily_briefs`, `next_best_actions`, `email_campaigns`.

### Current text
```
| Collection | Description |
|---|---|
| `chats` | Conversation history per session |
| `proposals` | Generated proposals with status and metadata |
| `endpoints` | Tracked API usage per user |
| `buyer_sessions` | Public buyer chat sessions per proposal |
| `onboarding` | User onboarding step completion |
```

### Fixed text
```
| Collection | Description |
|---|---|
| `users` | User accounts and credentials |
| `chats` | Conversation history per session |
| `proposals` | Generated proposals with status and metadata |
| `calls` | Voice call records and summaries |
| `endpoints` | Tracked API usage per user |
| `buyer_sessions` | Public buyer chat sessions per proposal |
| `onboarding` | User onboarding step completion |
| `automations` | Workflow automation definitions |
| `automation_runs` | Automation execution history |
| `agent_actions` | AI agent action logs |
| `proposal_revision_suggestions` | AI-generated proposal revision suggestions |
| `daily_briefs` | Cached daily sales intelligence briefs |
| `next_best_actions` | Cached next-best-action recommendations |
| `email_campaigns` | Bulk email campaign records |
```

---

## Issue 14: Stale duplicate files at `Pravaha/` level

### Files
- `Pravaha/INDEX.md` — stale copy of root `INDEX.md` (references Next.js 14.2.3, missing newer features)
- `Pravaha/IMPLEMENTATION_PLAN.md` — near-duplicate of root `IMPLEMENTATION_PLAN.md` (different title casing, same content)

### Problem
Developers may read the `Pravaha/` versions and get outdated or conflicting information. `plan2.md` already handles this correctly with a staleness header.

### Recommendation
Add a staleness header to both `Pravaha/` copies, following the pattern from `plan2.md`:

```markdown
> **Status note**: This file is not authoritative. The live version is at the repo root: [`INDEX.md`](../INDEX.md).
```

---

# Fix Plan Summary

| Priority | Issue | File(s) | Risk |
|---|---|---|---|
| 1 | Wrong `requirements.txt` filename | `Pravaha/frontend/README.md` | Blocks new developer setup |
| 2 | Wrong database name/singleton advice | `AGENTS.md` (root) | Misleads contributors into wrong DB pattern |
| 3 | Wrong LLM model name | 4 files | Confuses anyone debugging AI responses |
| 4 | Wrong Next.js version | `ABSTRACT.md`, `Pravaha/INDEX.md` | Misleads frontend contributors |
| 5 | Wrong bcrypt version | `AGENTS.md` (root), `Pravaha/backend/AGENTS.md` | Could cause dependency issues |
| 6 | Wrong chart/component filenames | `Pravaha/frontend/AGENTS.md` | Broken file references for frontend work |
| 7 | Wrong embedding dimension | `ABSTRACT.md` | Misleads vector DB configuration |
| 8 | Legacy "CLEO" name | `IMPLEMENTATION_PLAN.md` (root) | Brand confusion |
| 9 | Wrong package manager | `INDEX.md` (root) | Inconsistent setup instructions |
| 10 | Phantom `lib/types.ts` | `INDEX.md` (root) | Developer looks for nonexistent file |
| 11 | Incomplete collections list | `INDEX.md` (root) | Incomplete DB reference |
| 12 | Stale duplicate docs | `Pravaha/INDEX.md`, `Pravaha/IMPLEMENTATION_PLAN.md` | Outdated info read as current |

### Execution order

All 14 fixes are independent — no dependencies between them. They can be applied in any order or in parallel. Priority ranking above reflects developer impact.

### Files touched

| File | Issues |
|---|---|
| `AGENTS.md` (root) | 1, 2, 3, 4 |
| `Pravaha/backend/AGENTS.md` | 1, 4 |
| `Pravaha/frontend/AGENTS.md` | 7, 8 |
| `Pravaha/frontend/README.md` | 9 |
| `ABSTRACT.md` | 4, 5, 6 |
| `INDEX.md` (root) | 11, 12, 13 |
| `Pravaha/INDEX.md` | 5, 14 |
| `IMPLEMENTATION_PLAN.md` (root) | 10 |
| `Pravaha/IMPLEMENTATION_PLAN.md` | 14 |
